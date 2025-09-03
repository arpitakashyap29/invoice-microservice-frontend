import CustomButton from "../../atoms/CustomButton";
import CloseButton from "./CloseButton";
import "./styles.scss";

const Modal = ({
  width = "400px",
  onClose,
  isActive,
  title,
  name,
  onClick,
  id,
  type = "Delete",
  description,
  custom_description,
}) => {
  const styles = {
    width: width,
  };
  return (
    <div className={`modal ${isActive ? "active" : ""}`}>
      <div className="modal-content" style={styles}>
        <div className="modal-body p-4">
          <div className="w-100 d-flex justify-between">
            <p className="modal-heading mb-2 ">
              {type} {title}
            </p>
            <CloseButton onClose={onClose} />
          </div>
          {type === "Delete" ? (
            <p className="modal-description">
              Are you sure do you want to delete{" "}
              <span style={{ fontWeight: 800, color: "#545C6E" }}>{name}</span>{" "}
              from the {title} list.
            </p>
          ) : custom_description ? (
            <p className="modal-description">{custom_description}</p>
          ) : (
            <p className="modal-description">
              Are you sure you want archive {description}
            </p>
          )}

          <div className="d-flex w-100 mt-3">
            <CustomButton
              text="No"
              handleClick={onClose}
              style={{ flex: "1 0 45%" }}
              iconRequired={false}
            />
            {/* Adjust the style for the "Confirm" button */}
            <button
              className="btn-lg btn-primary mt-0"
              onClick={onClick}
              style={{ flex: "1 0 45%", marginLeft: "10px" }}
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
