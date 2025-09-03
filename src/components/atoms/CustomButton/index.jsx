import PropTypes from "prop-types";
import Add from "../../icons/Add";

const CustomButton = ({
  handleClick,
  icon,
  text,
  classes,
  type = "btn-outline-dark",
  buttonType = "button",
  style,
  disabled,
  forMobile,
  iconRequired = false,
  children,
  size = "btn",
}) => {
  return (
    <button
      onClick={handleClick}
      className={`${size} ${type} px-4 mt-0 ${classes} ${
        iconRequired ? "iconRequiredStyle" : ""
      }`}
      type={buttonType}
      style={style}
      disabled={disabled}
    >
      {iconRequired && (
        <i className={forMobile ? `d-flex` : `me-1 d-flex`}>
          {icon || <Add />}
        </i>
      )}

      {text || children}
    </button>
  );
};

CustomButton.propTypes = {
  handleClick: PropTypes.func,
  icon: PropTypes.any,
  text: PropTypes.string.isRequired,
  classes: PropTypes.string,
  type: PropTypes.string,
  style: PropTypes.object,
  disabled: PropTypes.bool,
  forMobile: PropTypes.bool,
};

export default CustomButton;
