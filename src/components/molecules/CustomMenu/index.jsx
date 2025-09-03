import React from "react";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import useScreenWidth from "../../../hooks/useScreenwidth";

const CustomMenu = ({ anchorEl, open, onClose, items }) => {
  const screenWidth = useScreenWidth();
  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          border: "1px solid #DEE3E7",
          boxShadow: "none",
          minWidth: "200px",
          marginTop: "8px",
          marginRight: "50px",
          borderRadius: "10px",
          padding: 0,
          "& .MuiList-root": {
            padding: "0px !important",
          },
        },
      }}
      {...(screenWidth < 900
        ? {
            anchorOrigin: {
              vertical: "bottom",
              horizontal: "right",
            },
            transformOrigin: {
              vertical: "top",
              horizontal: "right",
            },
          }
        : {})}
      PopperProps={{
        modifiers: [
          {
            name: "preventOverflow",
            options: {
              altBoundary: true, // Take into account the boundaries
              tether: true, // Keep the popper tethered to the anchor
            },
          },
        ],
      }}
      keepMounted // Ensure anchor element is respected
    >
      {items?.map((item, index) => (
        <MenuItem
          key={index}
          onClick={item?.onClick}
          sx={{
            "&:hover": {
              backgroundColor: "#F5F7F9", // Change to desired hover background color
            },
            color: "#1B242C",
            fontSize: "14px",
            fontWeight: "500",
            height: "44px",
          }}
        >
          <div className="d-flex align-items-center gap-2">
            <i>{item?.icon}</i>{" "}
            <span data-label={item?.label}>{item?.label}</span>
          </div>
        </MenuItem>
      ))}
    </Menu>
  );
};

export default CustomMenu;
