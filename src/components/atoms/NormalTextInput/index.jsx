import { useField } from "formik";
import "../TextInput/style.scss";
import { useState } from "react";
import Error from "../../atoms/Error";
import Info from "../Info";

const NormalTextInput = ({
  label,
  icon,
  InputHeight = "small",
  info,
  customBlur,
  blurError,
  width,
  required,
  ...props
}) => {
  const [placeholder, setPlaceholder] = useState(props.customholder);

  const handleFocus = () => {
    setPlaceholder(
      props.customholder.substring(0, 5) === "Enter"
        ? props.customholder.substring(5)
        : props.customholder
    );
  };

  const handleBlur = (event) => {
    // field.onBlur(event);
    if (event.target.value === "") {
      setPlaceholder(props.customholder);
    }
    if (customBlur) customBlur();
  };

  return (
    <>
      {label && <label htmlFor={props.id || props.name}>{label}</label>}
      <div
        className={`d-flex align-center input-container input_icon_wrap`}
        style={{ width: width }}
      >
        {icon && <div className={`input_icon`}>{icon}</div>}
        <input
          {...props}
          className={`${blurError ? "error-input " : ""}${
            InputHeight === "small" ? "primary-input-small" : "primary-input"
          } `}
          placeholder=""
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
        <label
          class={`${
            InputHeight === "small"
              ? "input-placeholder-small"
              : "input-placeholder"
          } ${required ? "required-field" : ""}`}
        >
          {placeholder}
        </label>
      </div>
      {info ? <Info info={info} /> : null}
    </>
  );
};

export default NormalTextInput;
