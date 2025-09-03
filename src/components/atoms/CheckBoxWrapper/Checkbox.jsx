import React from "react";
import "./_custom_checkbox.scss";
// a wrapper class for a regular HTML checkbox
function CheckboxWrapper({ customConainerStyles = {}, ...rest }) {
  return (
    <label className="check-container" style={customConainerStyles}>
      <input type="checkbox" {...rest} className="checkbox-input" />
      <span className="checkmark"></span>
    </label>
  );
}

export default CheckboxWrapper;
