import { memo, useCallback, useEffect, useState } from "react";
import { Heading } from "../../atoms/Heading";
import Search from "../../atoms/Search";
import CustomDatagrid from "../../molecules/CustomDatagrid";
import {
  deleteData,
  getData,
  patchData,
} from "../../../services/apiService/index";
import View from "../../icons/View";
import CustomButton from "../../atoms/CustomButton";
import { useNavigate } from "react-router-dom";
import { useCookies } from "react-cookie";
import Pagination from "../../atoms/Pagination";
import Edit from "../../icons/EditBlue";
import CustomMenu from "../../molecules/CustomMenu";
import HorizontalMenu from "../../icons/HorizontalMenu";
import moment from "moment";
import NoContentCard from "../../atoms/NoContentCard";

const InvoiceTemplate = () => {
  const navigate = useNavigate();
  const [cookies, setCookie] = useCookies([
    "t",
    "bid",
    "ibu",
    "mode",
    "iso",
    "email",
  ]);
  const isOwner = cookies.iso;
  const [employeeData, setEmployeeData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchData, setSearchData] = useState();
  const [selectedRow, setSelectedRow] = useState();
  const [anchorEl, setAnchorEl] = useState(null);
  const [loader, setLoader] = useState(true);
  const [filters, setFilters] = useState({});

  const menu = [
    {
      icon: <Edit height="20" width="20" />,
      label: "Edit",
      onClick: () => {
        navigate(`template-form/${selectedRow?._id}`);
      },
    },
  ];

  const GetemployeeData = async () => {
    setLoader(true);
    setCurrentPage(1);
    try {
      const res = await getData({
        endpoint: "template",
        token: cookies.t,
        params: {
          page: currentPage,
          limit: itemsPerPage,
          search: searchData,
        },
      });
      setEmployeeData(res?.data);
    } catch (error) {
      console.log("error", error);
    } finally {
      setLoader(false);
    }
  };
  useEffect(() => {
    setLoader(false);
    GetemployeeData();
  }, [itemsPerPage, currentPage, searchData, filters]);

  const handleEdit = (data) => {
    navigate(`/dashboard/setting/price/add/${data?._id}`);
  };

  const handleStatusMenu = (event, row) => {
    setAnchorEl(event.currentTarget);
    setSelectedRow(row);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const columns = [
    {
      field: "name",
      headerName: "Template Name",
      flex: 1,
      sortable: true,
      valueGetter: (param, row) => {
        return row.template_name;
      },
    },
    {
      field: "title",
      headerName: "Title",
      flex: 1,
      sortable: true,
      valueGetter: (param, row) => {
        return row.header_title;
      },
    },
    {
      field: "sun_tile",
      headerName: "Sub Title",
      flex: 1,
      sortable: true,
      valueGetter: (param, row) => {
        return row.header_subtitle;
      },
    },

    {
      headerName: "Actions",
      flex: 1,
      renderCell: (params) => {
        return (
          <>
            <>
              <span
                type="button"
                onClick={(event) => handleStatusMenu(event, params.row)}
              >
                <HorizontalMenu />
              </span>

              <CustomMenu
                anchorEl={anchorEl}
                open={Boolean(anchorEl) && selectedRow === params.row}
                onClose={handleClose}
                // items={menu}
                items={menu}
              />
            </>
          </>
        );
      },
    },
  ];
  console.log("employeeData",employeeData)

  const CustomNoRowsOverlay = memo(() => {
    return loader ? (
      <>
        {" "}
        <div
          className="w-100  d-flex align-items-center justify-content-center"
          style={{ height: "70vh" }}
        >
          <span
            className="spinner-border spinner-border-lr ms-2"
            style={{ color: "#3b424a", width: "50px", height: "50px" }}
            role="status"
            aria-hidden="true"
          ></span>
        </div>
      </>
    ) : (
      <>
        {!!(searchData || Object.keys(filters).length > 0) ? (
          <>
            <NoContentCard
              title="No Invoice Templates Found"
              tag="Create Bill"
              type="Pricing"
            />
          </>
        ) : (
          <>
            <NoContentCard
              title="No Invoice Templates created yet!"
              tag="Create Invoice Template"
              type="Pricing"
              classes="d-flex align-items-center"
              handleClick={() => {
                navigate("/dashboard/employees/add");
              }}
              subtitle={
                "Currently no invoice template created yet click on a create invoice template button to create invoice template"
              }
            />
          </>
        )}
      </>
    );
  });

  // Handle page change
  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
  }, []);

  // Handle items per page change
  const handleItemsPerPageChange = useCallback((perPage) => {
    setCurrentPage(1); // Reset current page to 1
    setItemsPerPage(perPage);
  }, []);

  return (
    <>
      <div className="headingSearchWrap">
        <div>
          <Heading className="HeadingStyle">Inovice Templates</Heading>
        </div>
        <div className="searchButton">
          <Search
            onSearchEmit={(data) => {
              setSearchData(data);
              setCurrentPage(1);
            }}
          />
          <CustomButton
            text="Create Invoice Template"
            type="btn-primary"
            handleClick={() => {
              navigate("template-form");
            }}
          />
        </div>
      </div>
      {console.log("Data :", employeeData)}
      <CustomDatagrid
        rows={employeeData?.[0]?.templateData || []}
        getRowId={(row) => row?._id}
        columns={columns}
        height={() => 50}
        hoverColor="ffffff"
        CustomNoRowsOverlay={CustomNoRowsOverlay}
        loader={loader}
      />
      {/* {employeeData?.[0]?.pageDetails?.count > 0 && (
        <Pagination
          itemsPerPage={itemsPerPage}
          totalItems={employeeData?.[0]?.pageDetails?.count}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          onItemsPerPageChange={handleItemsPerPageChange}
        />
      )} */}
    </>
  );
};

export default InvoiceTemplate;
