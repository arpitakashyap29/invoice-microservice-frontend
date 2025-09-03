import PropTypes from "prop-types";
const Lock = ({ className }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 20 24"
      fill="none"
    >
      <path
        d="M5 10V8C5 4.69 5.83333 2 10 2C14.1667 2 15 4.69 15 8V10"
        stroke="#4E5660"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        className={className}
      />
      <path
        d="M9.99984 18.5C11.1504 18.5 12.0832 17.3807 12.0832 16C12.0832 14.6193 11.1504 13.5 9.99984 13.5C8.84924 13.5 7.9165 14.6193 7.9165 16C7.9165 17.3807 8.84924 18.5 9.99984 18.5Z"
        stroke="#4E5660"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        className={className}
      />
      <path
        d="M14.1665 22H5.83317C2.49984 22 1.6665 21 1.6665 17V15C1.6665 11 2.49984 10 5.83317 10H14.1665C17.4998 10 18.3332 11 18.3332 15V17C18.3332 21 17.4998 22 14.1665 22Z"
        stroke="#4E5660"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        className={className}
      />
    </svg>
  );
};
Lock.propTypes = {
  className: PropTypes.string, // expects a string for additional class name
};
export default Lock;
