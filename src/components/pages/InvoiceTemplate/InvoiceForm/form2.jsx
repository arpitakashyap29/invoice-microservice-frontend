import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { postData, getData, patchData } from "../../../../services/apiService";
import { useNavigate, useParams } from "react-router-dom";
import InvoicePDFGenerator from "./InvoicePDFGenerator";
import Breadcrumb from "../../../atoms/Breadcrumb";
import { Heading } from "../../../atoms/Heading";
import NormalMyInput from "../../../atoms/NormalTextInput/normalInput";
import { DateSelector } from "../../../atoms/MonthYearSelector";
import { evaluate } from "mathjs";
import Checkbox from "../../../atoms/Checkbox";
import CheckboxWrapper from "../../../atoms/CheckBoxWrapper/Checkbox";
import MyDropdown from "../../../atoms/MyDropdown";
import Modal from "../../../atoms/modals/Modal";

const InvoiceCreationForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [attachments, setAttachments] = useState([]);
  const [isModalOpen, setIsModalopen] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [tempTableColumns, setTempTableColumns] = useState([]); // Temporary state for modal

  // GST Modal States
  const [isGSTModalOpen, setIsGSTModalOpen] = useState(false);
  const [gstConfig, setGSTConfig] = useState({
    taxType: 'GST (India)',
    placeOfSupply: '',
    gstType: 'CGST & SGST',
    addCess: false,
    isReverseChargeApplicable: false,
    gstEnabled: false
  });

  const [formData, setFormData] = useState({
    template_name: "",
    header_title: "",
    header_subtitle: "",
    header_fields: { invoice_date: "", due_date: "", invoice_no: "" },
    billed_by: { business_name: "" ,gst_number: ""},
    billed_to: { client_name: "" , gst_number:""},
    is_shipped_true: false,
    shipped_from: {},
    shipped_to: {},
    transport_details: {},
    currency: "INR",
    gst_enabled: false,
    gst_percentage: 0,
    show_totals: true,
    auto_calculate: true,
  });

  const [dynamicFields, setDynamicFields] = useState([]);
  const [billedByDynamicFields, setBilledByDynamicFields] = useState([]);
  const [billedToDynamicFields, setBilledToDynamicFields] = useState([]);
  const [shippedFromFields, setShippedFromFields] = useState([
    {
      id: 1,
      key: "",
      value: "",
    },
  ]);
  const [shippedToFields, setShippedToFields] = useState([
    {
      id: 1,
      key: "",
      value: "",
    },
  ]);
  const [transportFields, setTransportFields] = useState([
    {
      id: 1,
      key: "",
      value: "",
    },
  ]);
  const [tableColumns, setTableColumns] = useState([
    { id: 1, name: "item", type: "text", abbreviation: "Item", order: 1 },
    { id: 2, name: "quantity", type: "number", abbreviation: "Qty", order: 2 },
    { id: 3, name: "rate", type: "currency", abbreviation: "Rate", order: 3 },
    { id: 4, name: "amount", type: "currency", abbreviation: "Amt", order: 4 },
  ]);
  const [tableRows, setTableRows] = useState([
    { id: 1, item: "", quantity: "", rate: "", amount: "" },
  ]);
  const [loading, setLoading] = useState(false);

  // Indian states and union territories data
  const indianStatesAndUTs = [
    // States (28)
    { label: 'Andhra Pradesh', value: 'Andhra Pradesh' },
    { label: 'Arunachal Pradesh', value: 'Arunachal Pradesh' },
    { label: 'Assam', value: 'Assam' },
    { label: 'Bihar', value: 'Bihar' },
    { label: 'Chhattisgarh', value: 'Chhattisgarh' },
    { label: 'Goa', value: 'Goa' },
    { label: 'Gujarat', value: 'Gujarat' },
    { label: 'Haryana', value: 'Haryana' },
    { label: 'Himachal Pradesh', value: 'Himachal Pradesh' },
    { label: 'Jharkhand', value: 'Jharkhand' },
    { label: 'Karnataka', value: 'Karnataka' },
    { label: 'Kerala', value: 'Kerala' },
    { label: 'Madhya Pradesh', value: 'Madhya Pradesh' },
    { label: 'Maharashtra', value: 'Maharashtra' },
    { label: 'Manipur', value: 'Manipur' },
    { label: 'Meghalaya', value: 'Meghalaya' },
    { label: 'Mizoram', value: 'Mizoram' },
    { label: 'Nagaland', value: 'Nagaland' },
    { label: 'Odisha', value: 'Odisha' },
    { label: 'Punjab', value: 'Punjab' },
    { label: 'Rajasthan', value: 'Rajasthan' },
    { label: 'Sikkim', value: 'Sikkim' },
    { label: 'Tamil Nadu', value: 'Tamil Nadu' },
    { label: 'Telangana', value: 'Telangana' },
    { label: 'Tripura', value: 'Tripura' },
    { label: 'Uttar Pradesh', value: 'Uttar Pradesh' },
    { label: 'Uttarakhand', value: 'Uttarakhand' },
    { label: 'West Bengal', value: 'West Bengal' },
    
    // Union Territories (8)
    { label: 'Andaman and Nicobar Islands', value: 'Andaman and Nicobar Islands' },
    { label: 'Chandigarh', value: 'Chandigarh' },
    { label: 'Dadra and Nagar Haveli and Daman and Diu', value: 'Dadra and Nagar Haveli and Daman and Diu' },
    { label: 'Delhi', value: 'Delhi' },
    { label: 'Jammu and Kashmir', value: 'Jammu and Kashmir' },
    { label: 'Ladakh', value: 'Ladakh' },
    { label: 'Lakshadweep', value: 'Lakshadweep' },
    { label: 'Puducherry', value: 'Puducherry' }
  ];

  const stateCodeMap = {
  '01': 'Jammu and Kashmir',
  '02': 'Himachal Pradesh',
  '03': 'Punjab',
  '04': 'Chandigarh',
  '05': 'Uttarakhand',
  '06': 'Haryana',
  '07': 'Delhi',
  '08': 'Rajasthan',
  '09': 'Uttar Pradesh',
  '10': 'Bihar',
  '11': 'Sikkim',
  '12': 'Arunachal Pradesh',
  '13': 'Nagaland',
  '14': 'Manipur',
  '15': 'Mizoram',
  '16': 'Tripura',
  '17': 'Meghalaya',
  '18': 'Assam',
  '19': 'West Bengal',
  '20': 'Jharkhand',
  '21': 'Odisha',
  '22': 'Chhattisgarh',
  '23': 'Madhya Pradesh',
  '24': 'Gujarat',
  '25': 'Daman and Diu',
  '26': 'Dadra and Nagar Haveli',
  '27': 'Maharashtra',
  '28': 'Karnataka',
  '29': 'Goa',
  '30': 'Lakshadweep',
  '31': 'Kerala',
  '32': 'Tamil Nadu',
  '33': 'Puducherry',
  '34': 'Andaman and Nicobar Islands',
  '35': 'Andhra Pradesh',
  '36': 'Telangana',
  '37': 'Andhra Pradesh'
};

// Function to validate GST number format
const isValidGSTNumber = (gstNumber) => {
  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return gstRegex.test(gstNumber);
};

// Function to extract state code from GST number
const getStateCode = (gstNumber) => {
  return gstNumber.substring(0, 2);
};

// Function to get state name from code
const getStateName = (stateCode) => {
  return stateCodeMap[stateCode] || 'Unknown State';
};

// Function to determine GST type based on state codes
const determineGSTTypeFromNumbers = () => {
  const companyGST = formData.billed_by?.gst_number;
  const customerGST = formData.billed_to?.gst_number;
  
  if (!companyGST || !customerGST || !isValidGSTNumber(companyGST) || !isValidGSTNumber(customerGST)) {
    return null;
  }

  const companyStateCode = getStateCode(companyGST);
  const customerStateCode = getStateCode(customerGST);

  return companyStateCode === customerStateCode ? 'CGST & SGST' : 'IGST';
};

  useEffect(() => {
    if (id) {
      fetchInvoices();
    }
  }, [id]);

  // Initialize temp columns when modal opens
  useEffect(() => {
    if (isModalOpen) {
      setTempTableColumns([...tableColumns]);
    }
  }, [isModalOpen, tableColumns]);

  console.log("Shipped :", shippedFromFields);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      if (!id || id === "undefined" || id === "null") {
        toast.error("Invalid template ID");
        return;
      }
      const result = await getData({
        endpoint: "/template/getTemplateByID",
        params: { id: id },
      });
      if (result?.data) {
        const headerFields = result.data.header_fields || {};
        const billedByFields = result.data.billed_by || {};
        const billedToFields = result.data.billed_to || {};
        const shippedFromFields = result.data.shipped_from || {};
        const shippedToFields = result.data.shipped_to || {};
        const transportFields = result.data.transport_details || {};

        const staticFields = {
          invoice_date: headerFields.invoice_date || "",
          due_date: headerFields.due_date || "",
          invoice_no: headerFields.invoice_no || "",
        };
        const staticBilledBy = {
          business_name: billedByFields.business_name || "",
          gst_number: billedByFields.gst_number || "", 
        };
        const staticBilledTo = {
          client_name: billedToFields.client_name || "",
          gst_number: billedToFields.gst_number || "",
        };

        const dynamicFieldsFromAPI = Object.keys(headerFields)
          .filter(
            (key) =>
              key !== "invoice_date" &&
              key !== "due_date" &&
              key !== "invoice_no"
          )
          .map((key) => ({
            id: Date.now() + Math.random(),
            key,
            value: headerFields[key],
          }));
        const billedByDynamicFromAPI = Object.keys(billedByFields)
          .filter((key) => key !== "business_name")
          .map((key) => ({
            id: Date.now() + Math.random(),
            key,
            value: billedByFields[key],
          }));
        const billedToDynamicFromAPI = Object.keys(billedToFields)
          .filter((key) => key !== "client_name")
          .map((key) => ({
            id: Date.now() + Math.random(),
            key,
            value: billedToFields[key],
          }));
        const shippedFromDynamicFromAPI = Object.keys(shippedFromFields).map(
          (key) => ({
            id: Date.now() + Math.random(),
            key,
            value: shippedFromFields[key],
          })
        );
        const shippedToDynamicFromAPI = Object.keys(shippedToFields).map(
          (key) => ({
            id: Date.now() + Math.random(),
            key,
            value: shippedToFields[key],
          })
        );
        const transportDynamicFromAPI = Object.keys(transportFields).map(
          (key) => ({
            id: Date.now() + Math.random(),
            key,
            value: transportFields[key],
          })
        );

        setFormData({
          template_name: result.data.template_name || "",
          header_title: result.data.header_title || "",
          header_subtitle: result.data.header_subtitle || "",
          header_fields: staticFields,
          billed_by: staticBilledBy,
          billed_to: staticBilledTo,
          is_shipped_true: result.data.is_shipped_true || false,
          shipped_from: {},
          shipped_to: {},
          transport_details: {},
          currency: result.data.currency || "INR",
          gst_enabled: result.data.gst_enabled || false,
          gst_percentage: result.data.gst_percentage || 0,
          show_totals: result.data.show_totals !== false,
          auto_calculate: result.data.auto_calculate !== false,
        });
        setDynamicFields(dynamicFieldsFromAPI);
        setBilledByDynamicFields(billedByDynamicFromAPI);
        setBilledToDynamicFields(billedToDynamicFromAPI);
        setShippedFromFields(
          shippedFromDynamicFromAPI && shippedFromDynamicFromAPI.length > 0
            ? shippedFromDynamicFromAPI
            : [
                {
                  id: 1,
                  key: "",
                  value: "",
                },
              ]
        );
        setShippedToFields(
          shippedToDynamicFromAPI && shippedToDynamicFromAPI.length > 0
            ? shippedToDynamicFromAPI
            : [
                {
                  id: 1,
                  key: "",
                  value: "",
                },
              ]
        );
        setTransportFields(
          transportDynamicFromAPI && transportDynamicFromAPI.length > 0
            ? transportDynamicFromAPI
            : [
                {
                  id: 1,
                  key: "",
                  value: "",
                },
              ]
        );
        if (result.data.table_columns?.length > 0) {
          // Sort by order if available, otherwise maintain existing order
          const sortedColumns = result.data.table_columns.sort(
            (a, b) => (a.order || a.id) - (b.order || b.id)
          );
          setTableColumns(sortedColumns);
        }
        if (result.data.table_rows?.length > 0) {
          setTableRows(result.data.table_rows);
        }
      } else {
        toast.error("No template data found");
      }
    } catch (error) {
      console.error("Error fetching template:", error);
      toast.error(`Failed to load template: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Drag and Drop Functions for Modal
  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/html", e.target.outerHTML);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    if (draggedIndex === null) return;

    const draggedColumn = tempTableColumns[draggedIndex];
    const newColumns = [...tempTableColumns];

    // Remove dragged item
    newColumns.splice(draggedIndex, 1);
    // Insert at new position
    newColumns.splice(dropIndex, 0, draggedColumn);

    // Update order property
    const reorderedColumns = newColumns.map((col, index) => ({
      ...col,
      order: index + 1,
    }));

    setTempTableColumns(reorderedColumns);
    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  // Add column to temp state
  const addTempTableColumn = () => {
    const newId = Math.max(...tempTableColumns.map((col) => col.id), 0) + 1;
    const newColumn = {
      id: newId,
      name: `column_${newId}`,
      type: "text",
      abbreviation: `Col_${newId}`,
      formula: "",
      formulaType: "number",
      order: tempTableColumns.length + 1,
    };
    setTempTableColumns((prev) => [...prev, newColumn]);
  };

  // Remove column from temp state
  const removeTempTableColumn = (columnId) => {
    setTempTableColumns((prev) =>
      prev
        .filter((col) => col.id !== columnId)
        .map((col, index) => ({ ...col, order: index + 1 }))
    );
  };

  // Update temp column
  const updateTempTableColumn = (
    columnId,
    field,
    value,
    shouldValidate = false
  ) => {
    setTempTableColumns((prev) =>
      prev.map((col) => {
        if (col.id === columnId) {
          if (field === "formula" && value && shouldValidate) {
            const columnNames = prev.map((c) => c.name);
            if (!validateFormula(value, columnNames)) {
              return col; // Don't update if validation fails
            }
          }
          return { ...col, [field]: value };
        }
        return col;
      })
    );
  };

  // Save columns - apply temp changes to actual state
  const saveTableColumns = async () => {
    try {
      // Validate all columns before saving
      for (let column of tempTableColumns) {
        if (!column.name || !column.type || !column.abbreviation) {
          toast.error(
            "All table columns must have name, type, and abbreviation"
          );
          return;
        }
        if (column.type === "formula" && column.formula) {
          const columnNames = tempTableColumns.map((c) => c.name);
          if (!validateFormula(column.formula, columnNames)) return;
        }
      }

      // If we have an ID (editing existing template), save to backend
      if (id) {
        const result = await patchData({
          endpoint: `/template/updateColumns`,
          data: { table_columns: tempTableColumns },
          params: { id },
        });

        if (result) {
          toast.success("Columns updated successfully!");
        } else {
          toast.error("Failed to update columns");
          return;
        }
      }

      // Update the actual tableColumns state
      const oldColumns = [...tableColumns];
      setTableColumns(tempTableColumns);

      // Update table rows to match new column structure
      const removedColumns = oldColumns.filter(
        (oldCol) =>
          !tempTableColumns.find((newCol) => newCol.name === oldCol.name)
      );
      const addedColumns = tempTableColumns.filter(
        (newCol) => !oldColumns.find((oldCol) => oldCol.name === newCol.name)
      );

      setTableRows((prev) =>
        prev.map((row) => {
          const newRow = { ...row };
          // Remove data for deleted columns
          removedColumns.forEach((col) => {
            delete newRow[col.name];
          });
          // Add empty data for new columns
          addedColumns.forEach((col) => {
            newRow[col.name] = "";
          });
          return newRow;
        })
      );

      setIsModalopen(false);
      toast.success("Table columns saved successfully!");
    } catch (error) {
      console.error("Error saving columns:", error);
      toast.error("Failed to save columns");
    }
  };

  // Cancel changes - reset temp state
  const cancelColumnChanges = () => {
    setTempTableColumns([...tableColumns]);
    setIsModalopen(false);
  };

  // GST Configuration Functions
  const openGSTModal = () => {
    setIsGSTModalOpen(true);
  };

  const closeGSTModal = () => {
    setIsGSTModalOpen(false);
  };

  const handleGSTConfigChange = (field, value) => {
    setGSTConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addGSTColumns = () => {
    const baseColumns = [
      {
        id: Date.now() + 1,
        name: "hsn_sac",
        type: "text",
        abbreviation: "HSN/SAC",
        order: tableColumns.length + 1,
      },
      {
        id: Date.now() + 2,
        name: "gst_rate",
        type: "number",
        abbreviation: "GST Rate (%)",
        order: tableColumns.length + 2,
      }
    ];

    let gstTaxColumns = [];
    
    if (gstConfig.gstType === 'IGST') {
      gstTaxColumns = [
        {
          id: Date.now() + 3,
          name: "igst",
          type: "formula",
          abbreviation: "IGST",
          order: tableColumns.length + 3,
          formula: "(amount * gst_rate) / 100",
          formulaType: "currency"
        }
      ];
    } else { // CGST & SGST
      gstTaxColumns = [
        {
          id: Date.now() + 3,
          name: "cgst",
          type: "formula",
          abbreviation: "CGST",
          order: tableColumns.length + 3,
          formula: "(amount * gst_rate) / 200",
          formulaType: "currency"
        },
        {
          id: Date.now() + 4,
          name: "sgst",
          type: "formula",
          abbreviation: "SGST",
          order: tableColumns.length + 4,
          formula: "(amount * gst_rate) / 200",
          formulaType: "currency"
        }
      ];
    }

    const newColumns = [...baseColumns, ...gstTaxColumns];
    
    // Add columns to table
    setTableColumns(prev => [...prev, ...newColumns]);
    
    // Update table rows to include new columns
    setTableRows(prev => 
      prev.map(row => {
        const newRow = { ...row };
        newColumns.forEach(col => {
          newRow[col.name] = "";
        });
        return newRow;
      })
    );
  };

  const saveGSTConfiguration = () => {
    if (!gstConfig.placeOfSupply) {
      toast.error("Please select Place of Supply");
      return;
    }

    // If GST was already enabled, remove old GST columns first
    if (gstConfig.gstEnabled) {
      const gstColumnNames = ['hsn_sac', 'gst_rate', 'igst', 'cgst', 'sgst'];
      setTableColumns(prev => prev.filter(col => !gstColumnNames.includes(col.name)));
      setTableRows(prev => 
        prev.map(row => {
          const newRow = { ...row };
          gstColumnNames.forEach(colName => {
            delete newRow[colName];
          });
          return newRow;
        })
      );
    }

    // Add new GST columns based on selection
    addGSTColumns();
    
    // Update GST configuration
    setGSTConfig(prev => ({ ...prev, gstEnabled: true }));
    
    toast.success("GST configuration saved successfully!");
    closeGSTModal();
  };

  // ENHANCED calculateTotals function with GST breakdown
  const calculateTotals = () => {
    const subtotal = tableRows.reduce(
      (sum, row) => sum + (parseFloat(row.amount) || 0),
      0
    );

    // Initialize GST totals
    let cgstTotal = 0;
    let sgstTotal = 0;
    let igstTotal = 0;
    let cessTotal = 0;

    // Check if GST columns exist and calculate their totals
    const hasGSTColumns = gstConfig.gstEnabled;
    
    if (hasGSTColumns) {
      // Calculate totals for each GST column from table rows
      tableRows.forEach(row => {
        cgstTotal += parseFloat(row.cgst) || 0;
        sgstTotal += parseFloat(row.sgst) || 0;
        igstTotal += parseFloat(row.igst) || 0;
        cessTotal += parseFloat(row.cess) || 0;
      });
    }

    // Legacy GST calculation (fallback if old GST system is still used)
    const legacyGstAmount = formData.gst_enabled && !hasGSTColumns
      ? subtotal * (formData.gst_percentage / 100)
      : 0;

    // Total GST amount
    const totalGstAmount = cgstTotal + sgstTotal + igstTotal + cessTotal + legacyGstAmount;
    
    const total = subtotal + totalGstAmount;

    return { 
      subtotal, 
      cgstTotal,
      sgstTotal, 
      igstTotal,
      cessTotal,
      totalGstAmount,
      legacyGstAmount,
      total,
      hasGSTColumns,
      gstType: gstConfig.gstType
    };
  };

  // Rest of your existing functions remain the same...
  const addDynamicField = () => {
    setDynamicFields((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), key: "", value: "" },
    ]);
  };

  const removeDynamicField = (fieldId) => {
    setDynamicFields((prev) => prev.filter((field) => field.id !== fieldId));
  };

  const updateDynamicField = (fieldId, fieldType, newValue) => {
    setDynamicFields((prev) =>
      prev.map((field) =>
        field.id === fieldId ? { ...field, [fieldType]: newValue } : field
      )
    );
  };

  const addBilledByDynamicField = () => {
    setBilledByDynamicFields((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), key: "", value: "" },
    ]);
  };

  const removeBilledByDynamicField = (fieldId) => {
    setBilledByDynamicFields((prev) =>
      prev.filter((field) => field.id !== fieldId)
    );
  };

  const updateBilledByDynamicField = (fieldId, fieldType, newValue) => {
    setBilledByDynamicFields((prev) =>
      prev.map((field) =>
        field.id === fieldId ? { ...field, [fieldType]: newValue } : field
      )
    );
  };

  const addBilledToDynamicField = () => {
    setBilledToDynamicFields((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), key: "", value: "" },
    ]);
  };

  const removeBilledToDynamicField = (fieldId) => {
    setBilledToDynamicFields((prev) =>
      prev.filter((field) => field.id !== fieldId)
    );
  };

  const updateBilledToDynamicField = (fieldId, fieldType, newValue) => {
    setBilledToDynamicFields((prev) =>
      prev.map((field) =>
        field.id === fieldId ? { ...field, [fieldType]: newValue } : field
      )
    );
  };

  const addShippedFromField = () => {
    setShippedFromFields((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), key: "", value: "" },
    ]);
  };

  const removeShippedFromField = (fieldId) => {
    setShippedFromFields((prev) =>
      prev.filter((field) => field.id !== fieldId)
    );
  };

  const updateShippedFromField = (fieldId, fieldType, newValue) => {
    setShippedFromFields((prev) =>
      prev.map((field) =>
        field.id === fieldId ? { ...field, [fieldType]: newValue } : field
      )
    );
  };

  const addShippedToField = () => {
    setShippedToFields((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), key: "", value: "" },
    ]);
  };

  const removeShippedToField = (fieldId) => {
    setShippedToFields((prev) => prev.filter((field) => field.id !== fieldId));
  };

  const updateShippedToField = (fieldId, fieldType, newValue) => {
    setShippedToFields((prev) =>
      prev.map((field) =>
        field.id === fieldId ? { ...field, [fieldType]: newValue } : field
      )
    );
  };

  const addTransportField = () => {
    setTransportFields((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), key: "", value: "" },
    ]);
  };

  const removeTransportField = (fieldId) => {
    setTransportFields((prev) => prev.filter((field) => field.id !== fieldId));
  };

  const updateTransportField = (fieldId, fieldType, newValue) => {
    setTransportFields((prev) =>
      prev.map((field) =>
        field.id === fieldId ? { ...field, [fieldType]: newValue } : field
      )
    );
  };

  const addTableColumn = () => {
    const newId = Math.max(...tableColumns.map((col) => col.id), 0) + 1;
    const newColumn = {
      id: newId,
      name: `column_${newId}`,
      type: "text",
      abbreviation: `Col_${newId}`,
      formula: "",
      formulaType: "number",
      order: tableColumns.length + 1,
    };
    setTableColumns((prev) => [...prev, newColumn]);
    setTableRows((prev) =>
      prev.map((row) => ({ ...row, [newColumn.name]: "" }))
    );
  };

  const removeTableColumn = (columnId) => {
    const columnToRemove = tableColumns.find((col) => col.id === columnId);
    if (!columnToRemove) return;
    setTableColumns((prev) => prev.filter((col) => col.id !== columnId));
    setTableRows((prev) =>
      prev.map((row) => {
        const newRow = { ...row };
        delete newRow[columnToRemove.name];
        return newRow;
      })
    );
  };

  const validateFormula = (formula, columns) => {
    try {
      const cleanFormula = formula.trim();

      if (!cleanFormula) {
        toast.error("Formula cannot be empty");
        return false;
      }

      const foundTokens = cleanFormula.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) || [];
      const uniqueTokens = [...new Set(foundTokens)];
      const invalidVars = [];

      uniqueTokens.forEach((token) => {
        if (!isNaN(token)) return;
        const columnExists = columns.some(
          (col) => col.toLowerCase() === token.toLowerCase()
        );
        if (!columnExists) {
          invalidVars.push(token);
        }
      });

      const allowedCharsRegex = /^[a-zA-Z0-9_+\-*/().\s]+$/;
      if (!allowedCharsRegex.test(cleanFormula)) {
        toast.error(
          "Invalid formula: Contains invalid characters. Only letters, numbers, +, -, *, /, (, ) are allowed"
        );
        return false;
      }

      if (invalidVars.length > 0) {
        toast.error(
          `Invalid formula: Unknown column(s) ${invalidVars.join(", ")}`
        );
        return false;
      }

      let openParens = 0;
      for (let char of cleanFormula) {
        if (char === "(") openParens++;
        if (char === ")") openParens--;
        if (openParens < 0) {
          toast.error("Invalid formula: Unbalanced parentheses");
          return false;
        }
      }

      if (openParens !== 0) {
        toast.error("Invalid formula: Unbalanced parentheses");
        return false;
      }

      const consecutiveOperatorRegex = /[+\-*/]{2,}/;
      if (consecutiveOperatorRegex.test(cleanFormula.replace(/\s/g, ""))) {
        toast.error("Invalid formula: Invalid operator sequence");
        return false;
      }

      return true;
    } catch (error) {
      toast.error(`Invalid formula: ${error.message}`);
      return false;
    }
  };

  const updateTableColumn = (
    columnId,
    field,
    value,
    shouldValidate = false
  ) => {
    setTableColumns((prev) =>
      prev.map((col) => {
        if (col.id === columnId) {
          if (field === "formula" && value && shouldValidate) {
            const columnNames = prev.map((c) => c.name);
            if (!validateFormula(value, columnNames)) {
              return col; // Don't update if validation fails
            }
          }
          return { ...col, [field]: value };
        }
        return col;
      })
    );
  };

  const evaluateFormula = (formula, row, tableColumns) => {
    try {
      const scope = {};
      tableColumns.forEach((col) => {
        scope[col.name] = parseFloat(row[col.name]) || 0;
      });
      return evaluate(formula, scope);
    } catch (error) {
      console.error("Error evaluating formula:", formula, error);
      toast.error(`Failed to evaluate formula: ${formula}`);
      return 0;
    }
  };

  const addTableRow = () => {
    const newRow = { id: Date.now() + Math.random() };
    tableColumns.forEach((col) => {
      newRow[col.name] = col.type === "formula" ? "" : "";
    });
    setTableRows((prev) => [...prev, newRow]);
  };

  const removeTableRow = (rowId) => {
    setTableRows((prev) => prev.filter((row) => row.id !== rowId));
  };

  const updateTableRow = (rowId, columnName, value) => {
    setTableRows((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        const updatedRow = { ...row, [columnName]: value };
        const amountColumn = tableColumns.find((col) => col.name === "amount");
        if (
          formData.auto_calculate &&
          (columnName === "quantity" || columnName === "rate") &&
          amountColumn &&
          amountColumn.type !== "formula"
        ) {
          const quantity = parseFloat(updatedRow.quantity) || 0;
          const rate = parseFloat(updatedRow.rate) || 0;
          updatedRow.amount = (quantity * rate).toFixed(2);
        }
        tableColumns.forEach((col) => {
          if (col.type === "formula" && col.formula) {
            const result = evaluateFormula(
              col.formula,
              updatedRow,
              tableColumns
            );
            updatedRow[col.name] =
              col.formulaType === "currency" ? result.toFixed(2) : result;
          }
        });
        return updatedRow;
      })
    );
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleObjectChange = (e, parentKey) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [parentKey]: { ...prev[parentKey], [name]: value },
    }));
  };

  const handleDateChange = (value, name, parentKey) => {
    setFormData((prev) => ({
      ...prev,
      [parentKey]: { ...prev[parentKey], [name]: value },
    }));
  };

  const handleShippingToggle = (e) => {
    setFormData((prev) => ({ ...prev, is_shipped_true: e.target.checked }));
  };

  const handleCurrencyChange = (e) => {
    setFormData((prev) => ({ ...prev, currency: e.target.value }));
  };

  const handleGSTToggle = (e) => {
    setFormData((prev) => ({ ...prev, gst_enabled: e.target.checked }));
  };

  const handleGSTPercentageChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      gst_percentage: parseFloat(e.target.value) || 0,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.template_name)
      return toast.error("Template Name is required");
    if (!formData.header_title) return toast.error("Title is required");
    if (!formData.header_subtitle) return toast.error("Subtitle is required");
    // if (!formData.header_fields.invoice_date)
    //   return toast.error("Invoice Date is required");
    // if (!formData.header_fields.due_date)
    //   return toast.error("Due Date is required");
    if (!formData.billed_by.business_name)
      return toast.error("Business Name is required");
    if (!formData.billed_to.client_name)
      return toast.error("Client Name is required");

    for (let field of dynamicFields) {
      if (field.key.trim() || field.value.trim()) {
        if (!field.key.trim())
          return toast.error("All field keys must be filled");
        if (!field.value.trim())
          return toast.error("All field values must be filled");
      }
    }
    for (let field of billedByDynamicFields) {
      if (field.key.trim() || field.value.trim()) {
        if (!field.key.trim())
          return toast.error("All Billed By field keys must be filled");
        if (!field.value.trim())
          return toast.error("All Billed By field values must be filled");
      }
    }
    for (let field of billedToDynamicFields) {
      if (field.key.trim() || field.value.trim()) {
        if (!field.key.trim())
          return toast.error("All Billed To field keys must be filled");
        if (!field.value.trim())
          return toast.error("All Billed To field values must be filled");
      }
    }
    if (formData.is_shipped_true) {
      for (let field of shippedFromFields) {
        if (field.key.trim() || field.value.trim()) {
          if (!field.key.trim())
            return toast.error("All Shipped From field keys must be filled");
          if (!field.value.trim())
            return toast.error("All Shipped From field values must be filled");
        }
      }
      for (let field of shippedToFields) {
        if (field.key.trim() || field.value.trim()) {
          if (!field.key.trim())
            return toast.error("All Shipped To field keys must be filled");
          if (!field.value.trim())
            return toast.error("All Shipped To field values must be filled");
        }
      }
      for (let field of transportFields) {
        if (field.key.trim() || field.value.trim()) {
          if (!field.key.trim())
            return toast.error("All Transport field keys must be filled");
          if (!field.value.trim())
            return toast.error("All Transport field values must be filled");
        }
      }
    }
    for (let column of tableColumns) {
      if (!column.name || !column.type || !column.abbreviation) {
        return toast.error(
          "All table columns must have name, type, and abbreviation"
        );
      }
      if (column.type === "formula" && column.formula) {
        const columnNames = tableColumns.map((c) => c.name);
        if (!validateFormula(column.formula, columnNames)) return;
      }
    }
    if (
      formData.gst_enabled &&
      (!formData.gst_percentage || formData.gst_percentage < 0)
    ) {
      return toast.error("GST percentage must be provided when GST is enabled");
    }

    const dynamicFieldsObject = dynamicFields.reduce((acc, field) => {
      if (field.key.trim() && field.value.trim())
        acc[field.key.trim()] = field.value.trim();
      return acc;
    }, {});
    const billedByDynamicObject = billedByDynamicFields.reduce((acc, field) => {
      if (field.key.trim() && field.value.trim())
        acc[field.key.trim()] = field.value.trim();
      return acc;
    }, {});
    const billedToDynamicObject = billedToDynamicFields.reduce((acc, field) => {
      if (field.key.trim() && field.value.trim())
        acc[field.key.trim()] = field.value.trim();
      return acc;
    }, {});
    const shippedFromObject = shippedFromFields.reduce((acc, field) => {
      if (field.key.trim() && field.value.trim())
        acc[field.key.trim()] = field.value.trim();
      return acc;
    }, {});
    const shippedToObject = shippedToFields.reduce((acc, field) => {
      if (field.key.trim() && field.value.trim())
        acc[field.key.trim()] = field.value.trim();
      return acc;
    }, {});
    const transportObject = transportFields.reduce((acc, field) => {
      if (field.key.trim() && field.value.trim())
        acc[field.key.trim()] = field.value.trim();
      return acc;
    }, {});

    const finalFormData = {
      ...formData,
      header_fields: { ...formData.header_fields, ...dynamicFieldsObject },
      billed_by: { ...formData.billed_by, ...billedByDynamicObject },
      billed_to: { ...formData.billed_to, ...billedToDynamicObject },
      shipped_from: shippedFromObject,
      shipped_to: shippedToObject,
      transport_details: transportObject,
      table_columns: tableColumns,
      table_rows: tableRows,
      totals_config: calculateTotals(),
    };

    setLoading(true);
    try {
      if (id) {
        const result = await patchData({
          endpoint: `/template/update`,
          data: finalFormData,
          params: { id },
        });
        if (result) {
          toast.success("Template updated successfully!");
          navigate("/templates");
        } else {
          toast.error("Failed to update template");
        }
      } else {
        const result = await postData({
          endpoint: "/template/create",
          data: finalFormData,
        });
        if (result?.data) {
          toast.success("Template created successfully!");
          navigate("/templates");
        } else {
          toast.error("Failed to create template");
        }
      }
    } catch (error) {
      console.error("Error with template:", error);
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // UPDATED getCompleteTemplateData function to include gst_config
  const getCompleteTemplateData = () => {
    return {
      ...formData,
      header_fields: {
        ...formData.header_fields,
        ...dynamicFields.reduce((acc, field) => {
          if (field.key.trim() && field.value.trim())
            acc[field.key.trim()] = field.value.trim();
          return acc;
        }, {}),
      },
      billed_by: {
        ...formData.billed_by,
        ...billedByDynamicFields.reduce((acc, field) => {
          if (field.key.trim() && field.value.trim())
            acc[field.key.trim()] = field.value.trim();
          return acc;
        }, {}),
      },
      billed_to: {
        ...formData.billed_to,
        ...billedToDynamicFields.reduce((acc, field) => {
          if (field.key.trim() && field.value.trim())
            acc[field.key.trim()] = field.value.trim();
          return acc;
        }, {}),
      },
      shipped_from: shippedFromFields.reduce((acc, field) => {
        if (field.key.trim() && field.value.trim())
          acc[field.key.trim()] = field.value.trim();
        return acc;
      }, {}),
      shipped_to: shippedToFields.reduce((acc, field) => {
        if (field.key.trim() && field.value.trim())
          acc[field.key.trim()] = field.value.trim();
        return acc;
      }, {}),
      transport_details: transportFields.reduce((acc, field) => {
        if (field.key.trim() && field.value.trim())
          acc[field.key.trim()] = field.value.trim();
        return acc;
      }, {}),
      table_columns: tableColumns,
      table_rows: tableRows,
      totals_config: calculateTotals(), // This now includes GST breakdown
      gst_config: gstConfig, // ADDED - includes GST configuration
      terms_conditions: formData.terms_conditions,
      signatory_name: formData.billed_by.signatory_name,
      signatory_title: formData.billed_by.signatory_title,
      attachments: attachments,
    };
  };

  const formatDate = (dateString) =>
    dateString
      ? new Date(dateString).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : "";
      // FIXED TotalsPreview component - replace the existing one in your InvoiceCreationForm.js

const TotalsPreview = () => {
  const totals = calculateTotals();
  const currencySymbol = formData.currency === 'INR' ? '₹' : 
                        formData.currency === 'USD' ? '$' : 
                        formData.currency === 'EUR' ? '€' : 
                        formData.currency === 'GBP' ? '£' : '₹';

  return (
    <div style={{ marginTop: "20px", padding: "15px", backgroundColor: "#f8fafc", borderRadius: "4px", border: "1px solid #e5e7eb" }}>
      <h6 style={{ margin: "0 0 10px 0", color: "#374151" }}>💰 Totals Preview:</h6>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px", paddingBottom: "5px", borderBottom: "1px solid #e5e7eb" }}>
        <span style={{ fontWeight: "600" }}>Sub Total:</span>
        <span style={{ fontWeight: "600" }}>{currencySymbol}{totals.subtotal.toFixed(2)}</span>
      </div>
      
      {totals.hasGSTColumns && totals.gstType === 'CGST & SGST' && (
        <>
          {totals.cgstTotal > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
              <span>CGST:</span>
              <span>{currencySymbol}{totals.cgstTotal.toFixed(2)}</span>
            </div>
          )}
          {totals.sgstTotal > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
              <span>SGST:</span>
              <span>{currencySymbol}{totals.sgstTotal.toFixed(2)}</span>
            </div>
          )}
        </>
      )}
      
      {totals.hasGSTColumns && totals.gstType === 'IGST' && totals.igstTotal > 0 && (
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
          <span>IGST:</span>
          <span>{currencySymbol}{totals.igstTotal.toFixed(2)}</span>
        </div>
      )}
      
      {totals.legacyGstAmount > 0 && (
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
          <span>GST ({formData.gst_percentage}%):</span>
          <span>{currencySymbol}{totals.legacyGstAmount.toFixed(2)}</span>
        </div>
      )}
      
      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", fontSize: "16px", paddingTop: "8px", borderTop: "2px solid #374151", marginTop: "8px" }}>
        <span>Total Amount:</span>
        <span>{currencySymbol}{totals.total.toFixed(2)}</span>
      </div>
    </div>
  );
};

  

  return (
    <>
      <Breadcrumb
        labels={["Templates", id ? "Update Template" : "Create Template"]}
        stepsToRemove={id ? 1 : 0}
      />
      <Heading className="h5 mb-3 mt-3">
        {id ? "Update Template" : "Create Template"}
      </Heading>
      <hr />
      <div className="invoice-form-container">
        <form onSubmit={handleSubmit} className="invoice-form">
          <div
            className="d-flex flex-wrap w-100 mb-3"
            style={{ columnGap: "1.36%", rowGap: "16px" }}
          >
            <NormalMyInput
              type="text"
              name="template_name"
              value={formData.template_name}
              customholder="Template Name"
              onChange={handleInputChange}
              width="32.426%"
              required
            />
            <NormalMyInput
              type="text"
              name="header_title"
              value={formData.header_title}
              customholder="Title"
              onChange={handleInputChange}
              width="32.426%"
              required
            />
            <NormalMyInput
              type="text"
              name="header_subtitle"
              value={formData.header_subtitle}
              customholder="Subtitle"
              onChange={handleInputChange}
              width="32.426%"
              required
            />
            <NormalMyInput
              type="text"
              name="invoice_no"
              value={formData.header_fields.invoice_no}
              customholder="invoice_no"
              onChange={(e) => handleObjectChange(e, "header_fields")}
              width="32.426%"
              required
            />
          </div>

          {/* Dynamic Fields Section */}
          <div style={{ marginBottom: "25px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "15px",
              }}
            >
              <button
                type="button"
                onClick={addDynamicField}
                style={{
                  padding: "8px 12px",
                  backgroundColor: "#2E51C9",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "500",
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                }}
              >
                + Add Field
              </button>
            </div>
            {dynamicFields.map((field) => (
              <div
                key={field.id}
                style={{
                  display: "flex",
                  gap: "10px",
                  marginBottom: "15px",
                  alignItems: "flex-end",
                }}
              >
                <NormalMyInput
                  type="text"
                  value={field.key}
                  customholder="Enter Key"
                  onChange={(e) =>
                    updateDynamicField(field.id, "key", e.target.value)
                  }
                  width="32.426%"
                  required
                />
                <NormalMyInput
                  type="text"
                  value={field.value}
                  customholder="Enter Value"
                  onChange={(e) =>
                    updateDynamicField(field.id, "value", e.target.value)
                  }
                  width="32.426%"
                  required
                />
                <div style={{ display: "flex", gap: "5px" }}>
                  <button
                    type="button"
                    onClick={() => removeDynamicField(field.id)}
                    style={{
                      padding: "10px 12px",
                      backgroundColor: "#BE0F00",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: "500",
                      minWidth: "40px",
                    }}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={addDynamicField}
                    style={{
                      padding: "10px 12px",
                      backgroundColor: "#2E51C9",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: "500",
                      minWidth: "40px",
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
          {/* Billed By Section */}
<div style={{ marginBottom: "25px" }}>
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: "15px",
    }}
  >
    <Heading className="h5 mt-3">Billed By</Heading>
    <button
      type="button"
      onClick={addBilledByDynamicField}
      style={{
        padding: "8px 12px",
        backgroundColor: "#2E51C9",
        color: "white",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer",
        fontSize: "14px",
        fontWeight: "500",
        display: "flex",
        alignItems: "center",
        gap: "5px",
      }}
    >
      + Add Field
    </button>
  </div>
  <hr />
  
  {/* UPDATED PART - Now includes both business name and GST number */}
  <div style={{ display: "flex", gap: "20px", marginBottom: "15px" }}>
    <NormalMyInput
      type="text"
      name="business_name"
      value={formData.billed_by.business_name}
      customholder="Business Name"
      onChange={(e) => handleObjectChange(e, "billed_by")}
      width="32.426%"
      required
    />
    
    {/* Add Company GST Number field */}
    <NormalMyInput
      type="text"
      name="gst_number"
      value={formData.billed_by.gst_number || ''}
      customholder="Company GST Number (e.g., 27AABCU9603R1ZM)"
      onChange={(e) => {
        const gstValue = e.target.value.toUpperCase();
        handleObjectChange({ target: { name: 'gst_number', value: gstValue }}, "billed_by");
      }}
      width="32.426%"
    />
  </div>
  
  {/* Dynamic fields stay exactly the same */}
  {billedByDynamicFields.map((field) => (
    <div
      key={field.id}
      style={{
        display: "flex",
        gap: "10px",
        marginBottom: "15px",
        alignItems: "flex-end",
      }}
    >
      <NormalMyInput
        type="text"
        value={field.key}
        customholder="Enter Key"
        onChange={(e) =>
          updateBilledByDynamicField(field.id, "key", e.target.value)
        }
        width="32.426%"
        required
      />
      <NormalMyInput
        type="text"
        value={field.value}
        customholder="Enter Value"
        onChange={(e) =>
          updateBilledByDynamicField(
            field.id,
            "value",
            e.target.value
          )
        }
        width="32.426%"
        required
      />
      <div style={{ display: "flex", gap: "5px" }}>
        <button
          type="button"
          onClick={() => removeBilledByDynamicField(field.id)}
          style={{
            padding: "10px 12px",
            backgroundColor: "#BE0F00",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "500",
            minWidth: "40px",
          }}
        >
          -
        </button>
        <button
          type="button"
          onClick={addBilledByDynamicField}
          style={{
            padding: "10px 12px",
            backgroundColor: "#2E51C9",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "500",
            minWidth: "40px",
          }}
        >
          +
        </button>
      </div>
    </div>
  ))}
</div>

          
          {/* Billed To Section */}
          <div style={{ marginBottom: "25px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "15px",
              }}
            >
              <Heading className="h5 mt-3">Billed To</Heading>
              <button
                type="button"
                onClick={addBilledToDynamicField}
                style={{
                  padding: "8px 12px",
                  backgroundColor: "#2E51C9",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "500",
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                }}
              >
                + Add Field
              </button>
            </div>
            <hr />
            <div style={{ display: "flex", gap: "20px", marginBottom: "15px" }}>
              <NormalMyInput
                type="text"
                name="client_name"
                value={formData.billed_to.client_name}
                customholder="Enter Client Name"
                onChange={(e) => handleObjectChange(e, "billed_to")}
                width="32.426%"
                required
              />
              {/* Add Customer GST Number field */}
    <NormalMyInput
      type="text"
      name="gst_number"
      value={formData.billed_to.gst_number || ''}
      customholder="Customer GST Number (e.g., 29AABCU9603R1ZX)"
      onChange={(e) => {
        const gstValue = e.target.value.toUpperCase();
        handleObjectChange({ target: { name: 'gst_number', value: gstValue }}, "billed_to");
      }}
      width="32.426%"
    />

            </div>
            {billedToDynamicFields.map((field) => (
              <div
                key={field.id}
                style={{
                  display: "flex",
                  gap: "10px",
                  marginBottom: "15px",
                  alignItems: "flex-end",
                }}
              >
                <NormalMyInput
                  type="text"
                  value={field.key}
                  customholder="Enter Key"
                  onChange={(e) =>
                    updateBilledToDynamicField(field.id, "key", e.target.value)
                  }
                  width="32.426%"
                  required
                />
                <NormalMyInput
                  type="text"
                  value={field.value}
                  customholder="Enter Value"
                  onChange={(e) =>
                    updateBilledToDynamicField(
                      field.id,
                      "value",
                      e.target.value
                    )
                  }
                  width="32.426%"
                  required
                />
                <div style={{ display: "flex", gap: "5px" }}>
                  <button
                    type="button"
                    onClick={() => removeBilledToDynamicField(field.id)}
                    style={{
                      padding: "10px 12px",
                      backgroundColor: "#BE0F00",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: "500",
                      minWidth: "40px",
                    }}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={addBilledToDynamicField}
                    style={{
                      padding: "10px 12px",
                      backgroundColor: "#2E51C9",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: "500",
                      minWidth: "40px",
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Shipping Toggle and Details */}
          <div>
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  cursor: "pointer",
                  fontSize: "16px",
                  fontWeight: "600",
                  gap: "10px",
                  marginBottom: "5px",
                }}
              >
                <CheckboxWrapper
                  name="is_shipped_true"
                  type="checkbox"
                  customConainerStyles={{ marginBottom: "0" }}
                  checked={formData.is_shipped_true}
                  onChange={handleShippingToggle}
                />
                Enable Shipping Details
              </label>
            </div>
            {formData.is_shipped_true && (
              <div>
                {/* Shipped From */}
                <div style={{ marginBottom: "25px" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "15px",
                    }}
                  >
                    <Heading className="h5 mt-3">Shipped From</Heading>
                    <button
                      type="button"
                      onClick={addShippedFromField}
                      style={{
                        padding: "8px 12px",
                        backgroundColor: "#2E51C9",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: "500",
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                      + Add Field
                    </button>
                  </div>
                  <hr />
                  {shippedFromFields.map((field) => (
                    <div
                      key={field.id}
                      style={{
                        display: "flex",
                        gap: "10px",
                        marginBottom: "15px",
                        alignItems: "flex-end",
                      }}
                    >
                      <NormalMyInput
                        type="text"
                        value={field.key}
                        customholder="Enter Key"
                        onChange={(e) =>
                          updateShippedFromField(
                            field.id,
                            "key",
                            e.target.value
                          )
                        }
                        width="32.426%"
                        required
                      />
                      <NormalMyInput
                        type="text"
                        value={field.value}
                        customholder="Enter Value"
                        onChange={(e) =>
                          updateShippedFromField(
                            field.id,
                            "value",
                            e.target.value
                          )
                        }
                        width="32.426%"
                        required
                      />
                      <div style={{ display: "flex", gap: "5px" }}>
                        <button
                          type="button"
                          onClick={() => removeShippedFromField(field.id)}
                          style={{
                            padding: "10px 12px",
                            backgroundColor: "#BE0F00",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: "500",
                            minWidth: "40px",
                          }}
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={addShippedFromField}
                          style={{
                            padding: "10px 12px",
                            backgroundColor: "#2E51C9",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: "500",
                            minWidth: "40px",
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Shipped To */}
                <div style={{ marginBottom: "25px" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "15px",
                    }}
                  >
                    <Heading className="h5 mt-3">Shipped To</Heading>
                    <button
                      type="button"
                      onClick={addShippedToField}
                      style={{
                        padding: "8px 12px",
                        backgroundColor: "#2E51C9",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: "500",
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                      + Add Field
                    </button>
                  </div>
                  <hr />
                  {shippedToFields.map((field) => (
                    <div
                      key={field.id}
                      style={{
                        display: "flex",
                        gap: "10px",
                        marginBottom: "15px",
                        alignItems: "flex-end",
                      }}
                    >
                      <NormalMyInput
                        type="text"
                        value={field.key}
                        customholder="Enter Key"
                        onChange={(e) =>
                          updateShippedToField(field.id, "key", e.target.value)
                        }
                        width="32.426%"
                        required
                      />
                      <NormalMyInput
                        type="text"
                        value={field.value}
                        customholder="Enter Value"
                        onChange={(e) =>
                          updateShippedToField(
                            field.id,
                            "value",
                            e.target.value
                          )
                        }
                        width="32.426%"
                        required
                      />
                      <div style={{ display: "flex", gap: "5px" }}>
                        <button
                          type="button"
                          onClick={() => removeShippedToField(field.id)}
                          style={{
                            padding: "10px 12px",
                            backgroundColor: "#BE0F00",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: "500",
                            minWidth: "40px",
                          }}
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={addShippedToField}
                          style={{
                            padding: "10px 12px",
                            backgroundColor: "#2E51C9",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: "500",
                            minWidth: "40px",
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Transport Details */}
                <div style={{ marginBottom: "15px" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "15px",
                    }}
                  >
                    <Heading className="h5 mt-3">Transport Details</Heading>
                    <button
                      type="button"
                      onClick={addTransportField}
                      style={{
                        padding: "8px 12px",
                        backgroundColor: "#2E51C9",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: "500",
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                      + Add Field
                    </button>
                  </div>
                  <hr />
                  {transportFields.map((field) => (
                    <div
                      key={field.id}
                      style={{
                        display: "flex",
                        gap: "10px",
                        marginBottom: "15px",
                        alignItems: "flex-end",
                      }}
                    >
                      <NormalMyInput
                        type="text"
                        value={field.key}
                        customholder="Enter Key"
                        onChange={(e) =>
                          updateTransportField(field.id, "key", e.target.value)
                        }
                        width="32.426%"
                        required
                      />
                      <NormalMyInput
                        type="text"
                        value={field.value}
                        customholder="Enter Value"
                        onChange={(e) =>
                          updateTransportField(
                            field.id,
                            "value",
                            e.target.value
                          )
                        }
                        width="32.426%"
                        required
                      />
                      <div style={{ display: "flex", gap: "5px" }}>
                        <button
                          type="button"
                          onClick={() => removeTransportField(field.id)}
                          style={{
                            padding: "10px 12px",
                            backgroundColor: "#BE0F00",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: "500",
                            minWidth: "40px",
                          }}
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={addTransportField}
                          style={{
                            padding: "10px 12px",
                            backgroundColor: "#2E51C9",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: "500",
                            minWidth: "40px",
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* GST Configuration Section */}
          {/* <div style={{ marginBottom: "25px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "15px",
              }}
            >
              <h5
                style={{
                  margin: 0,
                  fontSize: "16px",
                  fontWeight: "600",
                  color: "#374151",
                }}
              >
                💰 Tax Configuration
              </h5>
              <div style={{ display: "flex", gap: "10px" }}>
                {!gstConfig.gstEnabled && (
                  <button
                    type="button"
                    onClick={openGSTModal}
                    style={{
                      padding: "8px 16px",
                      backgroundColor: "#7c3aed",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: "500",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    % Add GST
                  </button>
                )}
                {gstConfig.gstEnabled && (
                  <>
                    <button
                      type="button"
                      onClick={openGSTModal}
                      style={{
                        padding: "8px 16px",
                        backgroundColor: "#059669",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: "500",
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                       Edit GST
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        // Remove GST columns
                        const gstColumnNames = ['hsn_sac', 'gst_rate', 'igst', 'cgst', 'sgst'];
                        setTableColumns(prev => prev.filter(col => !gstColumnNames.includes(col.name)));
                        setTableRows(prev => 
                          prev.map(row => {
                            const newRow = { ...row };
                            gstColumnNames.forEach(colName => {
                              delete newRow[colName];
                            });
                            return newRow;
                          })
                        );
                        // Reset GST config
                        setGSTConfig({
                          taxType: 'GST (India)',
                          placeOfSupply: '',
                          gstType: 'CGST & SGST',
                          addCess: false,
                          isReverseChargeApplicable: false,
                          gstEnabled: false
                        });
                      }}
                      style={{
                        padding: "8px 16px",
                        backgroundColor: "#dc2626",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: "500",
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                       Remove GST
                    </button>
                  </>
                )}
              </div>
            </div>
            {gstConfig.gstEnabled && (
              <div style={{
                padding: "12px",
                backgroundColor: "#dcfce7",
                borderRadius: "4px",
                border: "1px solid #bbf7d0"
              }}>
                <div style={{ fontSize: "14px", color: "#166534", fontWeight: "500" }}>
                  ✅ GST Configured: {gstConfig.gstType} | Place of Supply: {gstConfig.placeOfSupply}
                </div>
              </div>
            )}
          </div> */}

          {/* Invoice Table Section */}
          <div>
            <div>
              <div>
                <Heading className="h5 mt-3">Invoice Table</Heading>
              </div>
            </div>
            <hr />

            {/* Table Data Section */}
            <div style={{ marginBottom: "25px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "15px",
                }}
              >
                <h5
                  style={{
                    margin: 0,
                    fontSize: "16px",
                    fontWeight: "600",
                    color: "#374151",
                  }}
                >
                  📝 Table Data
                </h5>
                <div className="d-flex gap-2">
                  <div>
                    <MyDropdown
                      data={[
                        { label: "Indian Rupee (₹)", value: "INR" },
                        { label: "US Dollar ($)", value: "USD" },
                        { label: "Euro (€)", value: "EUR" },
                        { label: "British Pound (£)", value: "GBP" },
                      ]}
                      selectedValue={formData.currency}
                      name="currency"
                      width="100%"
                      onChange={handleCurrencyChange}
                      placeholder={"Currency"}
                    />
                  </div>
                     <div style={{ display: "flex", gap: "10px" }}>
                {!gstConfig.gstEnabled && (
                  <button
                    type="button"
                    onClick={openGSTModal}
                    style={{
                      padding: "8px 16px",
                      backgroundColor: "#2e51c9",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: "500",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    % Add GST
                  </button>
                )}
                {gstConfig.gstEnabled && (
                  <>
                    <button
                      type="button"
                      onClick={openGSTModal}
                      style={{
                        padding: "8px 16px",
                        backgroundColor: "#2e51c9",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: "500",
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                       Edit GST
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        // Remove GST columns
                        const gstColumnNames = ['hsn_sac', 'gst_rate', 'igst', 'cgst', 'sgst'];
                        setTableColumns(prev => prev.filter(col => !gstColumnNames.includes(col.name)));
                        setTableRows(prev => 
                          prev.map(row => {
                            const newRow = { ...row };
                            gstColumnNames.forEach(colName => {
                              delete newRow[colName];
                            });
                            return newRow;
                          })
                        );
                        // Reset GST config
                        setGSTConfig({
                          taxType: 'GST (India)',
                          placeOfSupply: '',
                          gstType: 'CGST & SGST',
                          addCess: false,
                          isReverseChargeApplicable: false,
                          gstEnabled: false
                        });
                      }}
                      style={{
                        padding: "8px 16px",
                        backgroundColor: "#dc2626",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: "500",
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                       Remove GST
                    </button>
                  </>
                )}
              </div>
                  <button
                    type="button"
                    onClick={addTableRow}
                    style={{
                      padding: "8px 12px",
                      backgroundColor: "#2e51c9",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: "500",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    + Add Row
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsModalopen(true)}
                    style={{
                      padding: "8px 12px",
                      backgroundColor: "#2e51c9",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: "500",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    Customize Columns
                  </button>
                </div>
              </div>

              {/* Table Headers */}
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  marginBottom: "10px",
                  padding: "10px",
                  backgroundColor: "#2e51c9",
                  borderRadius: "4px",
                }}
              >
                {tableColumns.map((column) => (
                  <div
                    key={column.id}
                    style={{
                      flex: 1,
                      color: "white",
                      fontWeight: "600",
                      fontSize: "14px",
                    }}
                  >
                    {column.abbreviation}
                  </div>
                ))}
                <div
                  style={{
                    width: "80px",
                    color: "white",
                    fontWeight: "600",
                    fontSize: "14px",
                    textAlign: "center",
                  }}
                >
                  Actions
                </div>
              </div>

              {/* Table Rows */}
              {tableRows.map((row) => (
                <div
                  key={row.id}
                  style={{
                    display: "flex",
                    gap: "10px",
                    marginBottom: "10px",
                    alignItems: "center",
                  }}
                >
                  {tableColumns.map((column) => (
                    <div key={column.id} style={{ flex: 1 }}>
                      <input
                        type={
                          column.type === "number" || column.type === "currency"
                            ? "number"
                            : column.type === "date"
                            ? "date"
                            : column.type === "formula"
                            ? column.formulaType || "text"
                            : "text"
                        }
                        value={row[column.name] || ""}
                        onChange={(e) =>
                          updateTableRow(row.id, column.name, e.target.value)
                        }
                        placeholder={`Enter ${column.abbreviation.toLowerCase()}`}
                        step={column.type === "currency" ? "0.01" : "1"}
                        className="form-control"
                        style={{
                          padding: "8px 10px",
                          border: "1px solid #ddd",
                          borderRadius: "4px",
                          width: "100%",
                          fontSize: "14px",
                          backgroundColor:
                            column.type === "formula" ||
                            (column.name === "amount" &&
                              formData.auto_calculate)
                              ? "#f8fafc"
                              : "white",
                          cursor:
                            column.type === "formula" ||
                            (column.name === "amount" &&
                              formData.auto_calculate)
                              ? "not-allowed"
                              : "text",
                        }}
                        readOnly={
                          column.type === "formula" ||
                          (column.name === "amount" && formData.auto_calculate)
                        }
                      />
                    </div>
                  ))}
                  <div
                    style={{
                      width: "80px",
                      display: "flex",
                      gap: "5px",
                      justifyContent: "center",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => removeTableRow(row.id)}
                      style={{
                        padding: "6px 10px",
                        backgroundColor: "#BE0F00",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "12px",
                        fontWeight: "500",
                      }}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
              {tableRows.length === 0 && (
                <p
                  style={{
                    color: "#6c757d",
                    fontStyle: "italic",
                    textAlign: "center",
                    margin: "20px 0",
                    padding: "20px",
                    backgroundColor: "#f8fafc",
                    borderRadius: "4px",
                  }}
                >
                  No rows added. Click "Add Row" to start adding data to your
                  invoice table.
                </p>
              )}
            </div>
          </div>


          {/* Terms, Conditions, Signature, and Attachments */}
          <div style={{ marginBottom: "25px" }}>
            <h5
              style={{
                margin: "0 0 15px 0",
                fontSize: "16px",
                fontWeight: "600",
                color: "#374151",
              }}
            >
              Terms and Conditions
            </h5>
            <textarea
              name="terms_conditions"
              value={formData.terms_conditions || ""}
              onChange={handleInputChange}
              placeholder="Enter terms and conditions (e.g., Payment due within 15 days)"
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                fontSize: "14px",
                minHeight: "100px",
              }}
            />
          </div>

          {/* Submit Button */}
          <div style={{ textAlign: "right", marginTop: "20px" }}>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "10px 20px",
                backgroundColor: "#2e51c9",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: loading ? "not-allowed" : "pointer",
                fontSize: "16px",
                fontWeight: "500",
              }}
            >
              {loading
                ? "Processing..."
                : id
                ? "Update Template"
                : "Create Template"}
            </button>
          </div>
        </form>

        {/* PDF Generator */}
        <InvoicePDFGenerator
          templateData={getCompleteTemplateData()}
          currency={formData.currency}
        />
      </div>

      {/* Enhanced Customize Columns Modal */}
      <Modal
        isActive={isModalOpen}
        width={"1000px"}
        onClose={cancelColumnChanges}
      >
        <div style={{ padding: "20px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "20px",
            }}
          >
            <h5
              style={{
                margin: 0,
                fontSize: "18px",
                fontWeight: "600",
                color: "#374151",
              }}
            >
              Customize Table Columns
            </h5>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                onClick={addTempTableColumn}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#2e51c9",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "500",
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                }}
              >
                + Add Column
              </button>
            </div>
          </div>

          <div
            style={{
              marginBottom: "20px",
              padding: "10px",
              backgroundColor: "#f8fafc",
              borderRadius: "4px",
            }}
          >
            <p style={{ margin: "0", fontSize: "14px", color: "#6b7280" }}>
              💡 <strong>Tip:</strong> Drag and drop rows to reorder columns.
              Changes are temporary until you click "Save Changes".
            </p>
          </div>

          {/* Draggable Column List */}
          <div style={{ marginBottom: "20px" }}>
            {tempTableColumns.map((column, index) => (
              <div
                key={column.id}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                style={{
                  display: "flex",
                  gap: "10px",
                  marginBottom: "15px",
                  alignItems: "flex-end",
                  padding: "15px",
                  backgroundColor:
                    draggedIndex === index ? "#e0e7ff" : "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "6px",
                  cursor: "move",
                  transition: "background-color 0.2s",
                  boxShadow:
                    draggedIndex === index
                      ? "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
                      : "none",
                }}
              >
                {/* Drag Handle */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    width: "30px",
                    height: "40px",
                    color: "#9ca3af",
                    cursor: "move",
                  }}
                >
                  <div style={{ fontSize: "18px", lineHeight: "1" }}>⋮⋮</div>
                  <div style={{ fontSize: "10px", marginTop: "2px" }}>
                    #{column.order}
                  </div>
                </div>

                {/* Column Name */}
                <div className="form-group" style={{ flex: 1 }}>
                  <label
                    style={{
                      fontSize: "12px",
                      fontWeight: "500",
                      color: "#374151",
                    }}
                  >
                    Column Name
                  </label>
                  <input
                    type="text"
                    value={column.name}
                    onChange={(e) =>
                      updateTempTableColumn(column.id, "name", e.target.value)
                    }
                    placeholder="e.g., item, quantity, rate"
                    className="form-control"
                    style={{
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "4px",
                      width: "100%",
                      fontSize: "14px",
                    }}
                  />
                </div>

                {/* Column Abbreviation */}
                <div className="form-group" style={{ flex: 1 }}>
                  <label
                    style={{
                      fontSize: "12px",
                      fontWeight: "500",
                      color: "#374151",
                    }}
                  >
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={column.abbreviation}
                    onChange={(e) =>
                      updateTempTableColumn(
                        column.id,
                        "abbreviation",
                        e.target.value
                      )
                    }
                    placeholder="e.g., Item, Qty, Rate"
                    className="form-control"
                    style={{
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "4px",
                      width: "100%",
                      fontSize: "14px",
                    }}
                  />
                </div>

                {/* Column Type */}
                <div className="form-group" style={{ flex: 1 }}>
                  <label
                    style={{
                      fontSize: "12px",
                      fontWeight: "500",
                      color: "#374151",
                    }}
                  >
                    Type
                  </label>
                  <select
                    value={column.type}
                    onChange={(e) =>
                      updateTempTableColumn(column.id, "type", e.target.value)
                    }
                    className="form-control"
                    style={{
                      padding: "8px 12px",
                      border: "1px solid #d1d5db",
                      borderRadius: "4px",
                      width: "100%",
                      fontSize: "14px",
                    }}
                  >
                    <option value="text">Text</option>
                    <option value="number">Number</option>
                    <option value="currency">Currency</option>
                    <option value="date">Date</option>
                    <option value="formula">Formula</option>
                  </select>
                </div>

                {/* Formula Fields (if type is formula) */}
                {column.type === "formula" && (
                  <div style={{ display: "flex", gap: "10px", flex: 2 }}>
                    <div className="form-group" style={{ flex: 2 }}>
                      <label
                        style={{
                          fontSize: "12px",
                          fontWeight: "500",
                          color: "#374151",
                        }}
                      >
                        Formula (use column names, e.g., quantity * rate + 10)
                      </label>
                      <input
                        type="text"
                        value={column.formula || ""}
                        onChange={(e) =>
                          updateTempTableColumn(
                            column.id,
                            "formula",
                            e.target.value,
                            false // Don't validate while typing
                          )
                        }
                        onBlur={(e) =>
                          updateTempTableColumn(
                            column.id,
                            "formula",
                            e.target.value,
                            true // Validate when user finishes
                          )
                        }
                        placeholder="e.g., quantity * rate + 10"
                        className="form-control"
                        style={{
                          padding: "8px 12px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                          width: "100%",
                          fontSize: "14px",
                        }}
                      />
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label
                        style={{
                          fontSize: "12px",
                          fontWeight: "500",
                          color: "#374151",
                        }}
                      >
                        Formula Type
                      </label>
                      <select
                        value={column.formulaType || "number"}
                        onChange={(e) =>
                          updateTempTableColumn(
                            column.id,
                            "formulaType",
                            e.target.value
                          )
                        }
                        className="form-control"
                        style={{
                          padding: "8px 12px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                          width: "100%",
                          fontSize: "14px",
                        }}
                      >
                        <option value="number">Number</option>
                        <option value="currency">Currency</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div
                  style={{
                    display: "flex",
                    gap: "5px",
                    flexDirection: "column",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => removeTempTableColumn(column.id)}
                    style={{
                      padding: "6px 12px",
                      backgroundColor: "#dc2626",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "12px",
                      fontWeight: "500",
                      minWidth: "60px",
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Modal Footer */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "10px",
              borderTop: "1px solid #e5e7eb",
              paddingTop: "20px",
            }}
          >
            <button
              type="button"
              onClick={cancelColumnChanges}
              style={{
                padding: "10px 20px",
                backgroundColor: "#6b7280",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "500",
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveTableColumns}
              style={{
                padding: "10px 20px",
                backgroundColor: "#2e51c9",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "500",
              }}
            >
              Save Changes
            </button>
          </div>
        </div>
      </Modal>

      {/* GST Configuration Modal */}
      <Modal
        isActive={isGSTModalOpen}
        width={"600px"}
        onClose={closeGSTModal}
      >
        <div style={{ padding: "24px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "24px",
            }}
          >
            <h5
              style={{
                margin: 0,
                fontSize: "20px",
                fontWeight: "600",
                color: "#374151",
              }}
            >
              Configure Tax
            </h5>
            <button
              onClick={closeGSTModal}
              style={{
                background: "none",
                border: "none",
                fontSize: "24px",
                cursor: "pointer",
                color: "#9ca3af"
              }}
            >
              ×
            </button>
          </div>

          {/* 1. Select Tax Type */}
          <div style={{ marginBottom: "20px" }}>
            <label style={{
              display: "block",
              fontSize: "14px",
              fontWeight: "600",
              color: "#374151",
              marginBottom: "8px"
            }}>
              1. Select Tax Type<span style={{ color: "#dc2626" }}>*</span>
            </label>
            <MyDropdown
              data={[{ label: "GST (India)", value: "GST (India)" }]}
              selectedValue={gstConfig.taxType}
              onChange={(value) => handleGSTConfigChange('taxType', value)}
              placeholder="Select Tax Type"
              width="100%"
            />
          </div>

          {/* 2. Place of Supply */}
          <div style={{ marginBottom: "20px" }}>
            <label style={{
              display: "block",
              fontSize: "14px",
              fontWeight: "600",
              color: "#374151",
              marginBottom: "8px"
            }}>
              2. Place of Supply<span style={{ color: "#dc2626" }}>*</span>
            </label>
            <MyDropdown
              data={indianStatesAndUTs}
              selectedValue={gstConfig.placeOfSupply}
              onChange={(value) => handleGSTConfigChange('placeOfSupply', value)}
              placeholder="Select State/UT"
              width="100%"
            />
          </div>

          {/* 3. GST Type */}
          <div style={{ marginBottom: "20px" }}>
            <label style={{
              display: "block",
              fontSize: "14px",
              fontWeight: "600",
              color: "#374151",
              marginBottom: "12px"
            }}>
              3. GST Type<span style={{ color: "#dc2626" }}>*</span>
            </label>
            <div style={{ display: "flex", gap: "20px" }}>
              <label style={{
                display: "flex",
                alignItems: "center",
                cursor: "pointer",
                fontSize: "14px",
                gap: "8px"
              }}>
                <input
                  type="radio"
                  name="gstType"
                  value="IGST"
                  checked={gstConfig.gstType === 'IGST'}
                  onChange={(e) => handleGSTConfigChange('gstType', e.target.value)}
                  style={{ transform: "scale(1.1)" }}
                />
                IGST
              </label>
              <label style={{
                display: "flex",
                alignItems: "center",
                cursor: "pointer",
                fontSize: "14px",
                gap: "8px"
              }}>
                <input
                  type="radio"
                  name="gstType"
                  value="CGST & SGST"
                  checked={gstConfig.gstType === 'CGST & SGST'}
                  onChange={(e) => handleGSTConfigChange('gstType', e.target.value)}
                  style={{ transform: "scale(1.1)" }}
                />
                CGST & SGST
              </label>
            </div>
          </div>

          
          {/* Modal Footer */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "12px",
              borderTop: "1px solid #e5e7eb",
              paddingTop: "20px",
            }}
          >
            <button
              type="button"
              onClick={closeGSTModal}
              style={{
                padding: "10px 20px",
                backgroundColor: "transparent",
                color: "#6b7280",
                border: "1px solid #d1d5db",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "500",
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveGSTConfiguration}
              style={{
                padding: "10px 20px",
                backgroundColor: "#7c3aed",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "500",
              }}
            >
              Save Changes
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default InvoiceCreationForm;