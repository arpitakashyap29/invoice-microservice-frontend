import { fontSize, fontWeight, height, minHeight, padding } from "@mui/system";

export const customDropdownStyles = {
  control: (provided, state) => ({
    ...provided,
    minheight: '46px',
    height: '46px',
    outline: state.isFocused ? 'none' : 'none',
    // backgroundColor: state.isFocused ? '#ffffff' : '#F4F4F4', // Change to your focused background color
    border: state.isFocused
      ? '1px solid #146ef5 !important'
      : '1px solid #dee3e7 !important', // Change to your focused border color and width
    borderRadius: '4px',
    boxShadow: 'none',
    padding: '6px 14px',
    fontSize: '14px',
    fontWeight: 500,
    paddingBottom: '4px',
    paddingTop: '10px',
    // ":hover": {
    //   border: "1px solid #3D9BE9", // Change to your hover border color and width
    // },
  }),
  valueContainer: (provided) => ({
    ...provided,
    minheight: '46px',
    padding: 0,
    paddingTop :  '7px',
    fontSize: '16px',
    fontWeight : '500'
  }),
  inputContainer: (provided) => ({
    ...provided,
    minHeight: '46px',
  }),
  input: (provided, state) => ({
    ...provided,
    padding: 0,
    margin: 0,
    fontSize: '12px',
  }),
  option: (provided, state) => ({
    ...provided,
    backgroundColor: state.isFocused
      ? '#F6F9FF'
      : state.isSelected
      ? '#F6F9FF'
      : provided.backgroundColor,
    color: state.isSelected ? '#146EF5' : '#1B242C',
    ':hover': {
      backgroundColor: state.isFocused
        ? '#F6F9FF'
        : state.isSelected
        ? '#F6F9FF'
        : '#F4F4F4',
    },
  }),
  menu: (provided) => ({
    ...provided,
    // maxHeight: "200px", // Adjust this value based on your requirement
    overflowY: 'auto',
    zIndex: 111111111111,
    minWidth: '200px',
    border: '1px solid var(--Dark-6, #DEE3E7)',
    borderRadius: '6px',
    backgroundColor:'white !important',
    boxShadow: '0px 4px 4px 0px #0000001A',
  }),
  indicatorSeparator: (provided) => ({
    ...provided,
    backgroundColor: 'none',
  }),
  indicatorContainer: (provided) => ({
    ...provided,
    color: '#1A1D1F !important',
  }),
  clearIndicator: (provided) => ({
    ...provided,
    color: 'hsl(0,0%,0%)',
  }),
  dropdownIndicator: (provided) => ({
    ...provided,
    color: 'hsl(0,0%,0%)',
    paddingTop: '3px !important',
  }),
  singleValue : (provided) => ({
    ...provided,
    paddingLeft : '-1px',
    marginLeft : '0px',
  }),
  multiValue: (provided) => ({
    ...provided,
    backgroundColor: '#F6F9FF', // Set your desired color here
    borderRadius: '6px',
    border: '1px solid #efefef',
    padding: '5px',
    paddingTop: '0px',
    paddingBottom: '0px',
  }),

  multiValueLabel: (provided) => ({
    ...provided,
    fontSize: '15px',
    fontWeight: 500,
  }),
  multiValueRemove: (provided) => ({
    ...provided,
    backgroundColor: '#F6F9FF', // Set the background color for the remove button
    cursor: 'pointer', // Add a pointer cursor to indicate it's clickable
    color: '#6F767E',
    borderRadius: '6px',
    ':hover': {
      backgroundColor: '#F6F9FF', // Set the background color on hover
    },
  }),
};

export const filterDropdownStyles = {
  control: (provided, state) => ({
    ...provided,
    minheight: '46px',
    outline: state.isFocused ? 'none' : 'none',
    backgroundColor: '#ffffff', // Change to your focused background color
    border: state.isFocused
      ? '1px solid #3D9BE9 !important'
      : '1px solid #C0C4C9', // Change to your focused border color and width
    borderRadius: '60px',
    boxShadow: 'none',
    paddingLeft: '15px',
    fontSize: '14px',
    fontWeight: 500,
    minWidth: '180px',
    // ":hover": {
    //   border: "1px solid #3D9BE9", // Change to your hover border color and width
    // },
  }),
  valueContainer: (provided) => ({
    ...provided,
    minheight: '46px',
    padding: 0,
  }),
  inputContainer: (provided) => ({
    ...provided,
    minHeight: '46px',
  }),
  input: (provided, state) => ({
    ...provided,
    padding: 0,
    margin: 0,
    fontSize: '12px',
  }),
  option: (provided, state) => ({
    ...provided,
    backgroundColor: state.isFocused
      ? '#F8F8F8'
      : state.isSelected
      ? '#FFFFFF'
      : provided.backgroundColor,
    color: provided,
    ':hover': {
      backgroundColor: state.isFocused
        ? '#F8F8F8'
        : state.isSelected
        ? '#F4F4F4'
        : '#F4F4F4',
    },
  }),
  menu: (provided) => ({
    ...provided,
    // maxHeight: "200px", // Adjust this value based on your requirement
    overflowY: 'auto',
    zIndex: 10,
    minWidth: '200px',
    border: 'none',
    borderRadius: '16px',
    boxShadow: '0px 4px 20px 0px rgba(0, 0, 0, 0.125)',
    fontSize: '14px',
    fontWeight: 500,
  }),
  indicatorSeparator: (provided) => ({
    ...provided,
    backgroundColor: 'none',
    color: '#000',
  }),
  indicatorContainer: (provided) => ({
    ...provided,
  }),
  multiValue: (provided) => ({
    ...provided,
    backgroundColor: '#fff', // Set your desired color here
    borderRadius: '5px',
  }),
  multiValueRemove: (provided) => ({
    ...provided,
    backgroundColor: '#fff', // Set the background color for the remove button
    cursor: 'pointer', // Add a pointer cursor to indicate it's clickable
    ':hover': {
      backgroundColor: '#fff', // Set the background color on hover
    },
  }),
};

export const errorStyles = {
  control: (provided, state) => ({
    ...provided,
    minheight: '46px',
    outline: state.isFocused ? 'none' : 'none',
    backgroundColor: '#c5343412',
    border: '1px solid var(--Red, #c53434) !important',
    borderRadius: '4px',
    boxShadow: 'none',
    padding: '6px 14px',
    fontSize: '14px',
    fontWeight: 500,
    paddingBottom: '4px',
    paddingTop: '10px',
  }),
};

export const multiSelectStyles = {
  multiValueLabel: (provided) => ({
    ...provided,
    padding:"0 3px !important",
  }),
  valueContainer: (provided) => ({
    ...provided,
    padding: "2px !important",
    paddingTop: '20px !important',
    paddingLeft: '12px !important',
    gap:"5px !important",
  }),
  control:(provided)=>({
    ...provided,
    minHeight:"46px",
    height:"auto !important",
    border: "1px solid #dee3e7 !important"
  })
};

export const countryDropdownStyles={
  control: (provided, state) => ({
    ...provided,
    padding:" 6px 0px",
    paddingLeft:"4px",
    minHeight: '46px !important',
  }),
  indicatorContainer: (provided) => ({
    ...provided,
    padding:"0px !important"
  }),
  dropdownIndicator: (provided) => ({
    ...provided,
    padding:"0px !important"
  }),
  valueContainer: (provided) => ({
    ...provided,
    // minheight: '46px',
    padding: 0,
    fontSize: '16px',
    fontWeight : '500'
  }),
}



export const MuiCalenderStyles = () => {};
