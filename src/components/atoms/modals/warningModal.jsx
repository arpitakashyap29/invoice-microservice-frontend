import CustomButton from "../../atoms/CustomButton";
import CloseButton from "./CloseButton";
import "./styles.scss";

const WarningModal = ({
  width = "400px",
  onClose,
  isActive,
  title,
  name,
  onClick,
  id,
  type = "",
  description = "Are you sure you want to leave this page? Any unsaved changes will be lost.",
  innerdescription = "",
}) => {
  const styles = {
    width: width,
  };
  return (
    <div className={`modal ${isActive ? "active" : ""}`}>
      <div className="modal-content" style={styles}>
        <div className="modal-body p-4">
          <div className="w-100 d-flex justify-between">
            <p className="modal-heading mb-2 ">Unsaved Changes</p>
            <CloseButton onClose={onClose} />
          </div>
          {innerdescription && (
            <p
              className="modal-description"
              dangerouslySetInnerHTML={{ __html: innerdescription }}
            ></p>
          )}
          {!innerdescription && (
            <p className="modal-description">
              Are you sure you want to leave this page? Any unsaved changes will
              be lost.
            </p>
          )}

          <div className="d-flex w-100 mt-3">
            <CustomButton
              text="Stay"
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
              Proceed
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WarningModal;
