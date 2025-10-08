import { useState, useRef, useEffect } from 'react';
import "./MultiSelectFilter.css";
import { DownOutlined } from "@ant-design/icons";

export default function MultiSelectFilter({ onLocationChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItems, setSelectedItems] = useState([]); // Confirmed selections
  const [tempSelectedItems, setTempSelectedItems] = useState([]); // Temporary selections
  const dropdownRef = useRef(null);
  const checkboxRefs = useRef({});

  const locations = [
    'All',
    'Germantown',
    'Columbia'
  ];

  const filteredLocations = locations.filter(location =>
    location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        // Reset temp selections when closing without OK
        setTempSelectedItems(selectedItems);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [selectedItems]);

  // Initialize temp selections when dropdown opens
  useEffect(() => {
    if (isOpen) {
      setTempSelectedItems([...selectedItems]);
    }
  }, [isOpen, selectedItems]);

  // Handle indeterminate state for "All" checkbox
  useEffect(() => {
    const allCheckbox = checkboxRefs.current['All'];
    if (allCheckbox) {
      const individualLocations = locations.filter(loc => loc !== 'All');
      const selectedIndividualItems = tempSelectedItems.filter(item => item !== 'All');
      const someSelected = selectedIndividualItems.length > 0;
      const allSelected = individualLocations.every(loc => tempSelectedItems.includes(loc));
      
      // Set indeterminate when some (but not all) items are selected
      allCheckbox.indeterminate = someSelected && !allSelected;
    }
  }, [tempSelectedItems]);

  const toggleItem = (item) => {
    if (item === 'All') {
      // If All is clicked, check if it's already selected in temp
      if (tempSelectedItems.includes('All')) {
        // Deselect All and all other items
        setTempSelectedItems([]);
      } else {
        // Select All and all other items
        setTempSelectedItems(locations);
      }
    } else {
      setTempSelectedItems(prev => {
        let newSelected = prev.filter(i => i !== 'All');
        
        if (newSelected.includes(item)) {
          // Deselecting an item
          newSelected = newSelected.filter(i => i !== item);
        } else {
          // Selecting an item
          newSelected = [...newSelected, item];
          
          // Check if all 5 individual items are now selected
          const individualLocations = locations.filter(loc => loc !== 'All');
          const allIndividualSelected = individualLocations.every(loc => 
            newSelected.includes(loc)
          );
          
          // If all 5 are selected, add "All" too
          if (allIndividualSelected) {
            newSelected = locations;
          }
        }
        
        return newSelected;
      });
    }
  };

  const handleOk = () => {
    // Apply temporary selections as confirmed selections
    setSelectedItems([...tempSelectedItems]);
    setIsOpen(false);
    setSearchTerm('');
    
    // Send selected locations to parent component
    if (onLocationChange) {
      onLocationChange(tempSelectedItems);
    }
    
    //console.log('Confirmed selected items:', tempSelectedItems);
  };

  const handleCancel = () => {
    // Discard temporary selections, keep original confirmed selections
    setTempSelectedItems([...selectedItems]);
    setIsOpen(false);
    setSearchTerm('');
  };

  const getDisplayText = () => {
    if (selectedItems.length === 0) {
      return 'Locations';
    }
    if (selectedItems.includes('All')) {
      return 'All';
    }
    if (selectedItems.length === 1) {
      return selectedItems[0];
    }
    // Show first value + count of remaining items
    const firstValue = selectedItems[0];
    const remainingCount = selectedItems.length - 1;
    return `${firstValue} +${remainingCount}`;
  };

  return (
    <div className="demo-wrapper">
      <div className="multiselect-container" ref={dropdownRef}>
        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="multiselect-button"
          >
            <span className="multiselect-text">{getDisplayText()}</span>
            <DownOutlined 
              className={`chevron-icon ${isOpen ? 'open' : ''}`} 
            />
          </button>

          {isOpen && (
            <div className="multiselect-dropdown">
              <div className="search-container">
                <input
                  type="text"
                  placeholder="Search locations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>

              <div className={`options-container ${filteredLocations.length > 4 ? 'scrollable' : ''}`}>
                {filteredLocations.map((location) => (
                  <label key={location} className="option-item">
                    <input
                      type="checkbox"
                      ref={el => checkboxRefs.current[location] = el}
                      checked={tempSelectedItems.includes(location)}
                      onChange={() => toggleItem(location)}
                      className="option-checkbox"
                    />
                    <span className="option-text">{location}</span>
                  </label>
                ))}
                {filteredLocations.length === 0 && (
                  <div className="no-results">
                    No locations found
                  </div>
                )}
              </div>

              <div className="buttons-container">
                <button
                  onClick={handleCancel}
                  className="cancel-button"
                >
                  Cancel
                </button>
                <button
                  onClick={handleOk}
                  className="ok-button"
                >
                  Ok
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}