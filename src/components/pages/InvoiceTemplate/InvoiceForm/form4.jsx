import React, { useState, memo, useRef, useEffect } from "react";
import { useCookies } from "react-cookie";
import { v4 as uuidv4 } from "uuid"; // Import UUID for stable IDs
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import InvoicePDFGeneratorPreview from "./InvoicePDFGenerator";
import {
  Plus,
  X,
  Edit3,
  FileText,
  Settings,
  DollarSign,
  Package,
  Eye,
  ChevronDown,
  Menu,
} from "lucide-react";
import toast from "react-hot-toast";
import { getData, patchData, postData } from "../../../../services/apiService";
import { useNavigate, useParams } from "react-router-dom";
import { evaluate } from "mathjs";

// Memoize NormalMyInput to prevent unnecessary re-renders
const NormalMyInput = memo(
  ({
    type,
    name,
    value,
    customholder,
    onChange,
    onBlur,
    width,
    required,
    step,
    readOnly,
  }) => (
    <input
      type={type}
      name={name}
      value={value}
      placeholder={customholder}
      onChange={onChange}
      onBlur={onBlur}
      style={{ width, backgroundColor: readOnly ? "#f0f0f0" : "" }}
      required={required}
      step={step}
      readOnly={readOnly}
      className="input-field"
    />
  )
);

const Breadcrumb = ({ labels, stepsToRemove }) => <div></div>;
const Heading = ({ children, className }) => (
  <h2 className={className} style={{ fontWeight: "bold" }}>
    {children}
  </h2>
);

const MyDropdown = ({
  data,
  selectedValue,
  name,
  width,
  onChange,
  placeholder,
}) => (
  <select
    value={selectedValue}
    name={name}
    style={{ width }}
    onChange={onChange}
    className="dropdown-field"
  >
    <option value="" disabled>
      {placeholder}
    </option>
    {data.map((item) => (
      <option key={item.value} value={item.value}>
        {item.label}
      </option>
    ))}
  </select>
);

const CheckboxWrapper = ({
  name,
  type,
  checked,
  onChange,
  customConainerStyles,
}) => (
  <input
    type={type}
    name={name}
    checked={checked}
    onChange={onChange}
    style={customConainerStyles}
    className="checkbox-field"
  />
);

const Modal = ({ isActive, width, height, onClose, children }) => {
  if (!isActive) return null;
  return (
    <div className="modal-overlay">
      <div
        className="modal-container"
        style={{ width, height, maxHeight: "90vh", overflowY: "auto" }}
      >
        {children}
      </div>
    </div>
  );
};

const InvoiceCreationForm = () => {
   const [cookies] = useCookies(['bid']);
  const [formData, setFormData] = useState({
    template_name: "",
    header_title: "",
    header_subtitle: "",
    header_fields: { invoice_no: "" },
    billed_by: {
      business_name: "",
      gst_number: "",
    },
    billed_to: {
      client_name: "",
      gst_number: "",
      place_of_supply: "",
    },
    is_shipped_true: false,
    currency: "USD",
    terms_conditions: "",
    company_logo: null,
  });

  const [dynamicFields, setDynamicFields] = useState([]);
  const [billedByDynamicFields, setBilledByDynamicFields] = useState([]);
  const [billedToDynamicFields, setBilledToDynamicFields] = useState([]);
  const [shippedFromFields, setShippedFromFields] = useState([
    {
      id: uuidv4(),
      key: "",
      value: "",
    },
  ]);
  const [shippedToFields, setShippedToFields] = useState([
    {
      id: uuidv4(),
      key: "",
      value: "",
    },
  ]);
  const [transportFields, setTransportFields] = useState([
    {
      id: uuidv4(),
      key: "",
      value: "",
    },
  ]);
  const [tableRows, setTableRows] = useState([]);
  const [tableColumns, setTableColumns] = useState([
    {
      id: uuidv4(),
      name: "description",
      abbreviation: "Description",
      type: "text",
      readOnly: true,
      order: 1,
    },
    {
      id: uuidv4(),
      name: "quantity",
      abbreviation: "Quantity",
      type: "number",
      readOnly: true,
      order: 2,
    },
    {
      id: uuidv4(),
      name: "rate",
      abbreviation: "Rate",
      type: "number",
      readOnly: true,
      order: 3,
    },
    {
      id: uuidv4(),
      name: "amount",
      abbreviation: "Amount",
      type: "formula",
      formula: "quantity * rate",
      readOnly: true,
      order: 4,
    },
  ]);
  const [tempTableColumns, setTempTableColumns] = useState([
    {
      id: uuidv4(),
      name: "description",
      abbreviation: "Description",
      type: "text",
      readOnly: true,
      order: 1,
    },
    {
      id: uuidv4(),
      name: "quantity",
      abbreviation: "Quantity",
      readOnly: true,
      type: "number",
      order: 2,
    },
    {
      id: uuidv4(),
      name: "rate",
      abbreviation: "Rate",
      type: "number",
      readOnly: true,
      order: 3,
    },
    {
      id: uuidv4(),
      name: "amount",
      abbreviation: "Amount",
      type: "formula",
      formula: "quantity * rate",
      readOnly: true,
      order: 4,
    },
  ]);
  const [bankDetails, setBankDetails] = useState({
    bank_name: "",
    bank_number: "",
    bank_ifsc: "",
    bank_branch: "",
    bank_swift: "",
    qr_code: null,
  });
  const [bankDynamicFields, setBankDynamicFields] = useState([]);
  const [signatureData, setSignatureData] = useState({
    signer_name: "",
    signature_image: null,
    dynamic_fields: [],
  });
  const [notes, setNotes] = useState("");

  const [discount, setDiscount] = useState({ type: "percentage", value: 0 });
  const [additionalCharges, setAdditionalCharges] = useState([]);

  const [isDiscountOpen, setIsDiscountOpen] = useState(false);
  const [isAdditionalOpen, setIsAdditionalOpen] = useState(false);

  const [isModalOpen, setIsModalopen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [savedTemplates, setSavedTemplates] = useState(() => {
    const saved = localStorage.getItem("invoiceTemplates");
    return saved ? JSON.parse(saved) : [];
  });

  // New state for template sidebar
  const [isTemplateSidebarOpen, setIsTemplateSidebarOpen] = useState(false);

  const { id } = useParams();
  const navigate = useNavigate();
  const previewRef = useRef(null);

  const [qrNote, setQrNote] = useState("Scan to pay");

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

        if (
          result.data.additional_charges &&
          result.data.additional_charges.length > 0
        ) {
          setIsAdditionalOpen(true);
        }

        if (result.data.discount && result.data.discount.value > 0) {
          setIsDiscountOpen(true);
        }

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
          place_of_supply: billedToFields.place_of_supply || "",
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
            value: headerFields[key] || "",
          }));
        const billedByDynamicFromAPI = Object.keys(billedByFields)
          .filter((key) => key !== "business_name" && key !== "gst_number")
          .map((key) => ({
            id: Date.now() + Math.random(),
            key,
            value: billedByFields[key] || "",
          }));
        const billedToDynamicFromAPI = Object.keys(billedToFields)
          .filter((key) => key !== "client_name" && key !== "gst_number" && key !== "place_of_supply")
          .map((key) => ({
            id: Date.now() + Math.random(),
            key,
            value: billedToFields[key] || "",
          }));
        const shippedFromDynamicFromAPI = Object.keys(shippedFromFields).map(
          (key) => ({
            id: Date.now() + Math.random(),
            key,
            value: shippedFromFields[key] || "",
          })
        );
        const shippedToDynamicFromAPI = Object.keys(shippedToFields).map(
          (key) => ({
            id: Date.now() + Math.random(),
            key,
            value: shippedToFields[key] || "",
          })
        );
        const transportDynamicFromAPI = Object.keys(transportFields).map(
          (key) => ({
            id: Date.now() + Math.random(),
            key,
            value: transportFields[key] || "",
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
          terms_conditions: result.data.terms_conditions || "",
          company_logo: result.data.company_logo || null,
        });
        if (result.data.bank_details) {
          setBankDetails({
            bank_name: result.data.bank_details.bank_name || "",
            bank_number: result.data.bank_details.bank_number || "",
            bank_ifsc: result.data.bank_details.bank_ifsc || "",
            bank_branch: result.data.bank_details.bank_branch || "",
            bank_swift: result.data.bank_details.bank_swift || "",
            qr_code: result.data.bank_details.qr_code || null,
          });

          const bankDynamicFromAPI =
            result.data.bank_details.dynamic_fields?.map((field) => ({
              id: uuidv4(),
              key: field.label,
              value: field.value,
            })) || [];
          setBankDynamicFields(bankDynamicFromAPI);

          setQrNote(result.data.bank_details.qr_note || "Scan to pay");
        }
        if (result.data.signature_details) {
          setSignatureData({
            signer_name: result.data.signature_details.signer_name || "",
            signature_image:
              result.data.signature_details.signature_image || null,
            dynamic_fields:
              result.data.signature_details.dynamic_fields?.map((field) => ({
                id: uuidv4(),
                key: field.label,
                value: field.value,
              })) || [],
          });
        }
        if (result.data.discount) {
          setDiscount({
            ...result.data.discount,
            type: result.data.discount.type || "percentage",
            value: result.data.discount.value || 0,
          });
        }
        if (result.data.additional_charges) {
          setAdditionalCharges(
            result.data.additional_charges.map((charge) => ({
              ...charge,
              id: uuidv4(),
            }))
          );
        }

        setNotes(result.data.notes || "");
        setDynamicFields(dynamicFieldsFromAPI);
        setBilledByDynamicFields(billedByDynamicFromAPI);
        setBilledToDynamicFields(billedToDynamicFromAPI);
        setShippedFromFields(
          shippedFromDynamicFromAPI && shippedFromDynamicFromAPI.length > 0
            ? shippedFromDynamicFromAPI
            : [
                {
                  id: uuidv4(),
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
                  id: uuidv4(),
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
                  id: uuidv4(),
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
          setTempTableColumns(sortedColumns);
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

  useEffect(() => {
    if (id) {
      fetchInvoices();
    }
  }, [id]);

  useEffect(() => {
    if (selectedTemplate !== "domestic") return;
    const byGST = formData.billed_by.gst_number || "";
    const toGST = formData.billed_to.gst_number || "";
    const bothValid = byGST.length >= 2 && toGST.length >= 2;
    const updateColumns = (prev) => {
      let filtered = prev.filter(
        (col) =>
          !["cgst_rate", "sgst_rate", "igst_rate"].includes(col.name)
      );
      let maxOrder = Math.max(...filtered.map((c) => c.order || 0), 0);
      if (bothValid) {
        const byState = byGST.substring(0, 2);
        const toState = toGST.substring(0, 2);
        const sameState = byState === toState;
        if (sameState) {
          filtered.push({
            id: uuidv4(),
            name: "cgst_rate",
            abbreviation: "CGST %",
            type: "number",
            order: ++maxOrder,
          });
          filtered.push({
            id: uuidv4(),
            name: "sgst_rate",
            abbreviation: "SGST %",
            type: "number",
            order: ++maxOrder,
          });
        } else {
          filtered.push({
            id: uuidv4(),
            name: "igst_rate",
            abbreviation: "IGST %",
            type: "number",
            order: ++maxOrder,
          });
        }
      } else {
        filtered.push({
          id: uuidv4(),
          name: "cgst_rate",
          abbreviation: "CGST %",
          type: "number",
          order: ++maxOrder,
        });
        filtered.push({
          id: uuidv4(),
          name: "sgst_rate",
          abbreviation: "SGST %",
          type: "number",
          order: ++maxOrder,
        });
        filtered.push({
          id: uuidv4(),
          name: "igst_rate",
          abbreviation: "IGST %",
          type: "number",
          order: ++maxOrder,
        });
      }
      return filtered.sort((a, b) => a.order - b.order);
    };
    setTableColumns(updateColumns);
    setTempTableColumns(updateColumns);
  }, [formData.billed_by.gst_number, formData.billed_to.gst_number, selectedTemplate]);

  // Template Sidebar Component
  const TemplateSidebar = () => {
    if (!isTemplateSidebarOpen) return null;

    return (
      <div
        className="template-sidebar-overlay"
        onClick={() => setIsTemplateSidebarOpen(false)}
      >
        <div className="template-sidebar" onClick={(e) => e.stopPropagation()}>
          <div className="template-sidebar-header">
            <h3>Choose Template</h3>
            <button
              onClick={() => setIsTemplateSidebarOpen(false)}
              className="template-sidebar-close"
            >
              <X className="icon-sm" color="white" />
            </button>
          </div>

          <div className="template-sidebar-content">
            {/* Predefined Templates */}
            <div className="template-section">
              <h4>Predefined Templates</h4>
              <div className="template-options">
                <button
                  onClick={() => {
                    loadTemplate("domestic");
                    setIsTemplateSidebarOpen(false);
                  }}
                  className={`template-option ${
                    selectedTemplate === "domestic" ? "active" : ""
                  }`}
                >
                  <FileText className="icon-md" />
                  <div>
                    <strong>Domestic Template</strong>
                    <p>For Indian domestic transactions with CGST/SGST</p>
                  </div>
                </button>

                <button
                  onClick={() => {
                    loadTemplate("domestic-non-gst");
                    setIsTemplateSidebarOpen(false);
                  }}
                  className={`template-option ${
                    selectedTemplate === "domestic-non-gst" ? "active" : ""
                  }`}
                >
                  <FileText className="icon-md" />
                  <div>
                    <strong>Domestic Non-GST Template</strong>
                    <p>For domestic transactions without GST</p>
                  </div>
                </button>

                <button
                  onClick={() => {
                    loadTemplate("international");
                    setIsTemplateSidebarOpen(false);
                  }}
                  className={`template-option ${
                    selectedTemplate === "international" ? "active" : ""
                  }`}
                >
                  <FileText className="icon-md" />
                  <div>
                    <strong>International Template</strong>
                    <p>For international transactions</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Custom Template */}
            <div className="template-section">
              <h4>Custom Template</h4>
              <div className="custom-template-area">
                <button
                  onClick={() => {
                    loadTemplate("custom");
                    setIsTemplateSidebarOpen(false);
                  }}
                  className={`template-option ${
                    selectedTemplate === "custom" ? "active" : ""
                  }`}
                >
                  <FileText className="icon-md" />
                  <div>
                    <strong>Custom Template</strong>
                    <p>Start with a blank template and customize</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const numberToWords = (num) => {
    if (num === 0) return "Zero";

    const belowTwenty = [
      "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
      "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
    ];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    const thousands = ["", "Thousand", "Million", "Billion"];

    function helper(n) {
      if (n === 0) return "";
      if (n < 20) return belowTwenty[n] + " ";
      if (n < 100) return tens[Math.floor(n / 10)] + " " + helper(n % 10);
      if (n < 1000) return belowTwenty[Math.floor(n / 100)] + " Hundred " + helper(n % 100);
      for (let i = 1; i < thousands.length; i++) {
        const unit = Math.pow(1000, i);
        if (n < unit * 1000) {
          return helper(Math.floor(n / unit)) + " " + thousands[i] + " " + helper(n % unit);
        }
      }
    }

    return helper(num).trim();
  };

  const InvoicePreview = () => {
    const formatNorCurrency = (value) => {      
      return `${Number(value || 0).toFixed(2)}`;
    };

    const formatCurrency = (value) => {
      const symbol =
        formData.currency === "INR"
          ? "₹"
          : formData.currency === "USD"
          ? "$"
          : formData.currency === "EUR"
          ? "€"
          : "£";
      return `${symbol}${Number(value || 0).toFixed(2)}`;
    };

    const subtotal = tableRows.reduce(
      (sum, row) => sum + (Number(row.amount) || 0),
      0
    );
    let cgstTotal = 0;
    let sgstTotal = 0;
    let igstTotal = 0;
    if (tableColumns.some((col) => col.name === "cgst_rate")) {
      cgstTotal = tableRows.reduce(
        (sum, row) =>
          sum +
          ((Number(row.amount) || 0) * (Number(row.cgst_rate) || 0)) / 100,
        0
      );
    }
    if (tableColumns.some((col) => col.name === "sgst_rate")) {
      sgstTotal = tableRows.reduce(
        (sum, row) =>
          sum +
          ((Number(row.amount) || 0) * (Number(row.sgst_rate) || 0)) / 100,
        0
      );
    }
    if (tableColumns.some((col) => col.name === "igst_rate")) {
      igstTotal = tableRows.reduce(
        (sum, row) =>
          sum +
          ((Number(row.amount) || 0) * (Number(row.igst_rate) || 0)) / 100,
        0
      );
    }
    const gstTotal = cgstTotal + sgstTotal + igstTotal;

    // Discount Calculation on subtotal
    let discountAmount = 0;
    if (Number(discount.value) > 0) {
      discountAmount =
        discount.type === "percentage"
          ? (subtotal * (Number(discount.value) || 0)) / 100
          : Number(discount.value) || 0;
    }

    // Additional Charges Calculation on subtotal
    const additionalTotal = additionalCharges.reduce((sum, charge) => {
      const chargeAmount =
        charge.type === "percentage"
          ? (subtotal * (Number(charge.value) || 0)) / 100
          : Number(charge.value) || 0;
      return sum + chargeAmount;
    }, 0);

    const adjustedSubtotal = subtotal - discountAmount + additionalTotal;
    const grandTotal = adjustedSubtotal + gstTotal;

    const formatDate = (dateString) => {
      if (!dateString) return "";
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    };

    let gstRows = [];
    if (tableColumns.some((col) => col.name === "cgst_rate")) {
      gstRows.push(
        <tr key="cgst">
          <td
            style={{
              padding: "12px 15px",
              fontSize: "14px",
              color: "#333",
              fontWeight: "normal",
              textAlign: "left",
            }}
          >
            CGST
          </td>
          <td
            style={{
              padding: "12px 15px",
              fontSize: "14px",
              color: "#333",
              fontWeight: "normal",
              textAlign: "right",
            }}
          >
            {formatNorCurrency(cgstTotal)}
          </td>
        </tr>
      );
    }
    if (tableColumns.some((col) => col.name === "sgst_rate")) {
      gstRows.push(
        <tr key="sgst">
          <td
            style={{
              padding: "12px 15px",
              fontSize: "14px",
              color: "#333",
              fontWeight: "normal",
              textAlign: "left",
            }}
          >
            SGST
          </td>
          <td
            style={{
              padding: "12px 15px",
              fontSize: "14px",
              color: "#333",
              fontWeight: "normal",
              textAlign: "right",
            }}
          >
            {formatNorCurrency(sgstTotal)}
          </td>
        </tr>
      );
    }
    if (tableColumns.some((col) => col.name === "igst_rate")) {
      gstRows.push(
        <tr key="igst">
          <td
            style={{
              padding: "12px 15px",
              fontSize: "14px",
              color: "#333",
              fontWeight: "normal",
              textAlign: "left",
            }}
          >
            IGST
          </td>
          <td
            style={{
              padding: "12px 15px",
              fontSize: "14px",
              color: "#333",
              fontWeight: "normal",
              textAlign: "right",
            }}
          >
            {formatNorCurrency(igstTotal)}
          </td>
        </tr>
      );
    }

    // Additional Charges Rows
    const additionalRows = additionalCharges.map((charge, index) => {
      const chargeAmount =
        charge.type === "percentage"
          ? (subtotal * (Number(charge.value) || 0)) / 100
          : Number(charge.value) || 0;
      return (
        <>
          {charge.name && (
            <tr key={`additional-${index}`}>
              <td
                style={{
                  padding: "12px 15px",
                  fontSize: "14px",
                  color: "#333",
                  fontWeight: "normal",
                  textAlign: "left",
                }}
              >
                {charge.name}{" "}
                {charge.type === "percentage" ? `(${charge.value}%)` : ""}
              </td>
              <td
                style={{
                  padding: "12px 15px",
                  fontSize: "14px",
                  color: "#333",
                  fontWeight: "normal",
                  textAlign: "right",
                }}
              >
                {formatNorCurrency(chargeAmount)}
              </td>
            </tr>
          )}
        </>
      );
    });

    // Discount Row
    const discountRow =
      Number(discount.value) > 0 ? (
        <tr key="discount">
          <td
            style={{
              padding: "12px 15px",
              fontSize: "14px",
              color: "#333",
              fontWeight: "normal",
              textAlign: "left",
            }}
          >
            Discount{" "}
            {discount.type === "percentage" ? `(${discount.value}%)` : ""}
          </td>
          <td
            style={{
              padding: "12px 15px",
              fontSize: "14px",
              color: "#333",
              fontWeight: "normal",
              textAlign: "right",
            }}
          >
            {formatNorCurrency(discountAmount)}
          </td>
        </tr>
      ) : null;

    // Compute effective fields for all dynamic sections
    const effectiveDynamicFields = dynamicFields.filter(
      (field) => field.key.trim() !== "" && field.value.trim() !== ""
    );
    const effectiveBilledByDynamic = billedByDynamicFields.filter(
      (field) => field.key.trim() !== "" && field.value.trim() !== ""
    );
    const effectiveBilledToDynamic = billedToDynamicFields.filter(
      (field) => field.key.trim() !== "" && field.value.trim() !== ""
    );
    const effectiveShippedFrom = shippedFromFields.filter(
      (field) => field.key.trim() !== "" && field.value.trim() !== ""
    );
    const effectiveShippedTo = shippedToFields.filter(
      (field) => field.key.trim() !== "" && field.value.trim() !== ""
    );
    const effectiveTransport = transportFields.filter(
      (field) => field.key.trim() !== "" && field.value.trim() !== ""
    );
    const effectiveBankDynamic = bankDynamicFields.filter(
      (field) => field.key.trim() !== "" && field.value.trim() !== ""
    );
    const effectiveSignatureDynamic = signatureData.dynamic_fields.filter(
      (field) => field.key.trim() !== "" && field.value.trim() !== ""
    );

    // Bank section visibility
    const hasBankStatic =
      bankDetails.bank_name.trim() !== "" ||
      bankDetails.bank_number.trim() !== "" ||
      bankDetails.bank_ifsc.trim() !== "";
    const hasBank = hasBankStatic || effectiveBankDynamic.length > 0;

    // Signature section visibility
    const hasSignatureStatic =
      signatureData.signature_image || signatureData.signer_name.trim() !== "";
    const hasSignature =
      hasSignatureStatic || effectiveSignatureDynamic.length > 0;

    // Shipping section visibility
    const hasShipping =
      formData.is_shipped_true &&
      (effectiveShippedFrom.length > 0 || effectiveShippedTo.length > 0);

    // Transport visibility
    const hasTransport = effectiveTransport.length > 0;

    // Billed By visibility
    const hasBilledBy =
      formData.billed_by?.business_name?.trim() !== "" ||
      (formData.billed_by?.gst_number?.trim() || "") !== "" ||
      effectiveBilledByDynamic.length > 0;

    // Billed To visibility
    const hasBilledTo =
      formData.billed_to?.client_name?.trim() !== "" ||
      (formData.billed_to?.gst_number?.trim() || "") !== "" ||
      (formData.billed_to?.place_of_supply?.trim() || "") !== "" ||
      effectiveBilledToDynamic.length > 0;

    const currencyFullName = {
      INR: "Indian Rupee",
      USD: "United States Dollar",
      EUR: "Euro",
      GBP: "British Pound Sterling",
    }[formData.currency] || formData.currency;

    return (
      <div>
        <div
          ref={previewRef}
          style={{
            fontFamily: "Arial, sans-serif",
            margin: "0",
            padding: "20px",
            backgroundColor: "#f5f5f5",
          }}
        >
          <div
            style={{
              maxWidth: "800px",
              margin: "0 auto",
              backgroundColor: "white",
              padding: "30px",
              boxShadow: "0 0 10px rgba(0,0,0,0.1)",
            }}
          >
            {/* Header Section */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: "30px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center" }}>
                {formData.company_logo ? (
                  <img
                    src={formData.company_logo}
                    alt="Logo"
                    style={{
                      maxWidth: "60px",
                      maxHeight: "60px",
                      marginRight: "15px",
                      borderRadius: "8px",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      backgroundColor: "#ff6b35",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: "15px",
                    }}
                  >
                    <span
                      style={{
                        color: "white",
                        fontWeight: "bold",
                        fontSize: "20px",
                      }}
                    >
                      {formData.header_title
                        ? formData.header_title.charAt(0)
                        : "S"}
                    </span>
                  </div>
                )}
                <div>
                  <h1
                    style={{
                      margin: "0",
                      fontSize: "24px",
                      fontWeight: "bold",
                      color: "#333",
                    }}
                  >
                    {formData.header_title || "Company Name"}
                  </h1>
                  <p
                    style={{
                      margin: "5px 0 0 0",
                      fontSize: "14px",
                      color: "#666",
                    }}
                  >
                    {formData.header_subtitle || "Company Address"}
                  </p>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                {formData.header_fields?.invoice_no && (
                  <h2 style={{ margin: "0", fontSize: "20px", color: "#333" }}>
                    Invoice No{" "}
                    <span style={{ color: "#ff6b35" }}>
                      {formData.header_fields?.invoice_no}
                    </span>
                  </h2>
                )}
                {effectiveDynamicFields.map((field) => (
                  <p
                    key={field.id}
                    style={{ margin: "5px 0", fontSize: "14px", color: "#666" }}
                  >
                    {field.key.replace(/_/g, " ")}: {field.value}
                  </p>
                ))}
              </div>
            </div>

            {/* From and To Section */}
            {(hasBilledBy || hasBilledTo) && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "30px",
                }}
              >
                {hasBilledBy && (
                  <div style={{ width: hasBilledTo ? "45%" : "100%" }}>
                    <h3
                      style={{
                        margin: "0 0 15px 0",
                        fontSize: "16px",
                        color: "#333",
                      }}
                    >
                      From
                    </h3>
                    <div>
                      {formData.billed_by?.business_name?.trim() !== "" && (
                        <h4
                          style={{
                            margin: "0 0 5px 0",
                            fontSize: "16px",
                            color: "#333",
                            fontWeight: "bold",
                          }}
                        >
                          {formData.billed_by?.business_name}
                        </h4>
                      )}
                      {formData.billed_by?.gst_number && (
                        <p
                          style={{
                            margin: "5px 0",
                            fontSize: "14px",
                            color: "#666",
                            lineHeight: "1.5",
                          }}
                        >
                          GST: {formData.billed_by.gst_number}
                        </p>
                      )}
                      {effectiveBilledByDynamic.map((field) => (
                        <p
                          key={field.id}
                          style={{
                            margin: "5px 0",
                            fontSize: "14px",
                            color: "#666",
                            lineHeight: "1.5",
                          }}
                        >
                          {field.key.replace(/_/g, " ")}: {field.value}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
                {hasBilledTo && (
                  <div style={{ width: hasBilledBy ? "45%" : "100%", display: "flex", justifyContent: "space-between" }}>
                    <div style={{ width: "100%" }}>
                      <h3
                        style={{
                          margin: "0 0 15px 0",
                          fontSize: "16px",
                          color: "#333",
                        }}
                      >
                        To
                      </h3>
                      <div>
                        {formData.billed_to?.client_name?.trim() !== "" && (
                          <h4
                            style={{
                              margin: "0 0 5px 0",
                              fontSize: "16px",
                              color: "#333",
                              fontWeight: "bold",
                            }}
                          >
                            {formData.billed_to?.client_name}
                          </h4>
                        )}
                        {formData.billed_to?.gst_number && (
                          <p
                            style={{
                              margin: "5px 0",
                              fontSize: "14px",
                              color: "#666",
                              lineHeight: "1.5",
                            }}
                          >
                            GST: {formData.billed_to.gst_number}
                          </p>
                        )}
                        {formData.billed_to?.place_of_supply && (
                          <p
                            style={{
                              margin: "5px 0",
                              fontSize: "14px",
                              color: "#666",
                              lineHeight: "1.5",
                            }}
                          >
                            <strong>Place of Supply:</strong> {formData.billed_to.place_of_supply}
                          </p>
                        )}
                        {effectiveBilledToDynamic.map((field) => (
                          <p
                            key={field.id}
                            style={{
                              margin: "5px 0",
                              fontSize: "14px",
                              color: "#666",
                              lineHeight: "1.5",
                            }}
                          >
                            {field.key.replace(/_/g, " ")}: {field.value}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Shipping Details */}
            {hasShipping && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "30px",
                }}
              >
                {effectiveShippedFrom.length > 0 && (
                  <div style={{ width: "45%" }}>
                    <h3
                      style={{
                        margin: "0 0 15px 0",
                        fontSize: "16px",
                        color: "#333",
                      }}
                    >
                      Shipped From
                    </h3>
                    <div>
                      {effectiveShippedFrom.map((field) => (
                        <p
                          key={field.id}
                          style={{
                            margin: "5px 0",
                            fontSize: "14px",
                            color: "#666",
                            lineHeight: "1.5",
                          }}
                        >
                          {field.key.replace(/_/g, " ")}: {field.value}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
                {effectiveShippedTo.length > 0 && (
                  <div style={{ width: "45%" }}>
                    <h3
                      style={{
                        margin: "0 0 15px 0",
                        fontSize: "16px",
                        color: "#333",
                      }}
                    >
                      Shipped To
                    </h3>
                    <div>
                      {effectiveShippedTo.map((field) => (
                        <p
                          key={field.id}
                          style={{
                            margin: "5px 0",
                            fontSize: "14px",
                            color: "#666",
                            lineHeight: "1.5",
                          }}
                        >
                          {field.key.replace(/_/g, " ")}: {field.value}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Invoice Description */}
            {formData.header_fields?.description && (
              <div style={{ marginBottom: "20px" }}>
                <p style={{ margin: "0", fontSize: "14px", color: "#333" }}>
                  <strong>Invoice For:</strong>{" "}
                  {formData.header_fields.description}
                </p>
              </div>
            )}

            {/* Invoice Table */}
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginBottom: "30px",
              }}
            >
              <thead>
                <tr style={{ backgroundColor: "#f8f9fa" }}>
                  {tableColumns.map((col) => (
                    <th
                      key={col.id}
                      style={{
                        padding: "15px",
                        textAlign:
                          col.type === "currency" || col.type === "number"
                            ? "right"
                            : "left",
                        fontSize: "14px",
                        color: "#333",
                        borderBottom: "1px solid #ddd",
                      }}
                    >
                      {col.abbreviation}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableRows.map((row, index) => (
                  <tr key={row.id}>
                    {tableColumns.map((col) => (
                      <td
                        key={col.id}
                        style={{
                          padding: "15px",
                          textAlign:
                            col.type === "currency" || col.type === "number"
                              ? "right"
                              : "left",
                          fontSize: "14px",
                          color: "#333",
                          borderBottom: "1px solid #eee",
                        }}
                      >
                        {col.name.endsWith("_rate")
                          ? (row[col.name] || 0) + "%"
                          : col.type === "currency" ||
                            ["amount"].includes(col.name)
                          ? formatNorCurrency(row[col.name] || 0)
                          : row[col.name] || ""}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Footer Section */}
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div style={{ width: "60%" }}>
                {/* Bank Details Section */}
                {hasBank && (
                  <>
                    <h5
                      style={{
                        margin: "20px 0 5px 0",
                        fontSize: "14px",
                        color: "#333",
                        fontWeight: "bold",
                      }}
                    >
                      Bank Details
                    </h5>
                    {bankDetails.bank_name && (
                      <p
                        style={{
                          margin: "5px 0",
                          fontSize: "12px",
                          color: "#666",
                        }}
                      >
                        Bank Name: {bankDetails.bank_name}
                      </p>
                    )}
                    {bankDetails.bank_number && (
                      <p
                        style={{
                          margin: "5px 0",
                          fontSize: "12px",
                          color: "#666",
                        }}
                      >
                        Account Number: {bankDetails.bank_number}
                      </p>
                    )}
                    {bankDetails.bank_ifsc && (
                      <p
                        style={{
                          margin: "5px 0",
                          fontSize: "12px",
                          color: "#666",
                        }}
                      >
                        IFSC Code: {bankDetails.bank_ifsc}
                      </p>
                    )}
                    {bankDetails.qr_code && (
                      <div style={{ textAlign: "left", margin: "5px 0" }}>
                        <img
                          src={bankDetails.qr_code}
                          alt="QR Code"
                          style={{
                            maxWidth: "100px",
                            maxHeight: "100px",
                            marginBottom: "5px",
                          }}
                        />
                        <p style={{ fontSize: "12px", margin: "0" }}>{qrNote}</p>
                      </div>
                    )}
                    {bankDetails.bank_branch && (
                      <p style={{ margin: "5px 0", fontSize: "12px", color: "#666" }}>
                        Branch: {bankDetails.bank_branch}
                      </p>
                    )}
                    {bankDetails.bank_swift && (
                      <p style={{ margin: "5px 0", fontSize: "12px", color: "#666" }}>
                        SWIFT/BIC: {bankDetails.bank_swift}
                      </p>
                    )}
                    {effectiveBankDynamic.map((field) => (
                      <p
                        key={field.id}
                        style={{
                          margin: "5px 0",
                          fontSize: "12px",
                          color: "#666",
                        }}
                      >
                        {field.key}: {field.value}
                      </p>
                    ))}
                  </>
                )}

                {formData.terms_conditions && (
                  <>
                    <h4
                      style={{
                        margin: "20px 0 10px 0",
                        fontSize: "16px",
                        color: "#333",
                        fontWeight: "bold",
                      }}
                    >
                      Terms and Conditions
                    </h4>
                    <div
                      style={{
                        margin: "0 0 10px 0",
                        fontSize: "12px",
                        color: "#666",
                        lineHeight: "1.4",
                      }}
                    >
                      {formData.terms_conditions
                        .split("\n")
                        .map((line, index) => (
                          <p
                            key={index}
                            style={{ margin: "0 0 8px 0", color: "#666" }}
                          >
                            {line}
                          </p>
                        ))}
                    </div>
                  </>
                )}

                {hasTransport && (
                  <>
                    <h5
                      style={{
                        margin: "20px 0 5px 0",
                        fontSize: "14px",
                        color: "#333",
                        fontWeight: "bold",
                      }}
                    >
                      Transport Details
                    </h5>
                    {effectiveTransport.map((field) => (
                      <p
                        key={field.id}
                        style={{
                          margin: "5px 0",
                          fontSize: "12px",
                          color: "#666",
                        }}
                      >
                        {field.key.replace(/_/g, " ")}: {field.value}
                      </p>
                    ))}
                  </>
                )}
              </div>

              {/* Total Section and Signature */}
              <div style={{ width: "35%" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <tr>
                    <td
                      style={{
                        padding: "12px 15px",
                        fontSize: "14px",
                        color: "#333",
                        fontWeight: "normal",
                        textAlign: "left",
                      }}
                    >
                      Subtotal
                    </td>
                    <td
                      style={{
                        padding: "12px 15px",
                        fontSize: "14px",
                        color: "#333",
                        fontWeight: "normal",
                        textAlign: "right",
                      }}
                    >
                      {formatNorCurrency(subtotal)}
                    </td>
                  </tr>
                  {discountRow}
                  {additionalRows}
                  {gstRows}
                  <tr style={{ backgroundColor: "#f8f9fa" }}>
                    <td
                      style={{
                        padding: "12px 15px",
                        fontSize: "16px",
                        color: "#333",
                        fontWeight: "bold",
                        textAlign: "left",
                      }}
                    >
                      Total
                    </td>
                    <td
                      style={{
                        padding: "12px 15px",
                        fontSize: "16px",
                        color: "#333",
                        fontWeight: "bold",
                        textAlign: "right",
                      }}
                    >
                      {formatCurrency(grandTotal)}
                    </td>
                  </tr>
                  <tr>
                    <td
                      colSpan={2}
                      style={{
                        padding: "12px 15px",
                        fontSize: "14px",
                        color: "#333",
                        fontWeight: "normal",
                        textAlign: "left",
                        fontStyle: "italic",
                      }}
                    >
                      Amount in words: {currencyFullName} {numberToWords(Math.floor(grandTotal))} only
                    </td>
                  </tr>
                </table>

                {/* Signature Section on Right Below Total */}
                {hasSignature && (
                  <>
                    <h5
                      style={{
                        margin: "20px 0 5px 0",
                        fontSize: "14px",
                        color: "#333",
                        fontWeight: "bold",
                      }}
                    >
                      Authorized Signatory
                    </h5>
                    {signatureData.signature_image && (
                      <img
                        src={signatureData.signature_image}
                        alt="Signature"
                        style={{
                          maxWidth: "150px",
                          height: "auto",
                          marginBottom: "10px",
                        }}
                      />
                    )}
                    {signatureData.signer_name && (
                      <p
                        style={{
                          margin: "5px 0",
                          fontSize: "12px",
                          color: "#666",
                        }}
                      >
                        {signatureData.signer_name}
                      </p>
                    )}
                    {effectiveSignatureDynamic.map((field) => (
                      <p
                        key={field.id}
                        style={{
                          margin: "5px 0",
                          fontSize: "12px",
                          color: "#666",
                        }}
                      >
                        {field.key}: {field.value}
                      </p>
                    ))}
                  </>
                )}
              </div>
            </div>
            {notes && (
              <>
                <h5
                  style={{
                    margin: "20px 0 5px 0",
                    fontSize: "14px",
                    color: "#333",
                    fontWeight: "bold",
                  }}
                >
                  Additional Notes
                </h5>
                <div
                  style={{
                    fontSize: "12px",
                    color: "#666",
                    lineHeight: "1.4",
                    borderRadius: "4px",
                  }}
                >
                  {notes.split("\n").map((line, index) => (
                    <p
                      key={index}
                      style={{ margin: "0 0 8px 0", color: "#666" }}
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </>
            )}

            {/* Footer Logo */}
            <div
              style={{
                textAlign: "center",
                marginTop: "40px",
                paddingTop: "20px",
                borderTop: "1px solid #eee",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {formData.company_logo ? (
                  <img
                    src={formData.company_logo}
                    alt="Logo"
                    style={{
                      maxWidth: "30px",
                      maxHeight: "30px",
                      marginRight: "10px",
                      borderRadius: "6px",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "30px",
                      height: "30px",
                      backgroundColor: "#ff6b35",
                      borderRadius: "6px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: "10px",
                    }}
                  >
                    <span
                      style={{
                        color: "white",
                        fontWeight: "bold",
                        fontSize: "16px",
                      }}
                    >
                      {formData.header_title
                        ? formData.header_title.charAt(0)
                        : "S"}
                    </span>
                  </div>
                )}
                <span
                  style={{
                    fontSize: "18px",
                    fontWeight: "bold",
                    color: "#333",
                  }}
                >
                  {formData.header_title || "Company Name"}
                </span>
              </div>
              <p
                style={{
                  margin: "15px 0 0 0",
                  fontSize: "12px",
                  color: "#666",
                }}
              >
                Thank you for your business!
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };
  const InvoicePDFGenerator = ({ templateData, currency }) => {
    const handleGeneratePDF = async () => {
      try {
        // First open preview if not already open
        if (!isPreviewOpen) {
          setIsPreviewOpen(true);
          // Wait a moment for the preview to render
          await new Promise((resolve) => setTimeout(resolve, 500));
        }

        if (!previewRef.current) {
          alert("Unable to generate PDF. Please try opening preview first.");
          return;
        }

        console.log("Generating PDF...");
        const canvas = await html2canvas(previewRef.current, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: "#ffffff",
          logging: false,
          width: previewRef.current.scrollWidth,
          height: previewRef.current.scrollHeight,
        });

        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF("p", "mm", "a4");
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
        const imgX = (pdfWidth - imgWidth * ratio) / 2;
        const imgY = 0;

        pdf.addImage(
          imgData,
          "PNG",
          imgX,
          imgY,
          imgWidth * ratio,
          imgHeight * ratio
        );
        pdf.save(
          `invoice-${formData.header_fields.invoice_no || "template"}.pdf`
        );
        console.log("PDF generated successfully!");
      } catch (error) {
        console.error("Error generating PDF:", error);
        alert("Error generating PDF. Please try again.");
      }
    };

    const handlePreview = () => {
      console.log("Opening preview...");
      setIsPreviewOpen(true);
    };

    return (
      <div className="pdf-generator">
        <button
          className="pdf-button"
          onClick={handlePreview}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            opacity: 1,
            cursor: "pointer",
          }}
        >
          <Eye className="icon-sm stroke-white" /> Preview Invoice
        </button>
        <button
          className="pdf-button"
          onClick={handleGeneratePDF}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            opacity: 1,
            cursor: "pointer",
          }}
        >
          📄 Generate PDF
        </button>
      </div>
    );
  };

  const handlePreview = () => {
    console.log("Opening preview...");
    setIsPreviewOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleObjectChange = (e, objectName) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [objectName]: { ...prev[objectName], [name]: value },
    }));
  };

  const handleShippingToggle = (e) => {
    setFormData((prev) => ({ ...prev, is_shipped_true: e.target.checked }));
  };

  const handleCurrencyChange = (e) => {
    setFormData((prev) => ({ ...prev, currency: e.target.value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData((prev) => ({ ...prev, company_logo: e.target.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    setFormData((prev) => ({ ...prev, company_logo: null }));
    const input = document.getElementById("logo-upload");
    if (input) input.value = "";
  };
  // Add these AFTER your existing handler functions
  const handleBankDetailsChange = (e) => {
    const { name, value } = e.target;
    setBankDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handleQRUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setBankDetails((prev) => ({ ...prev, qr_code: e.target.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeQR = () => {
    setBankDetails((prev) => ({ ...prev, qr_code: null }));
    const input = document.getElementById("qr-upload");
    if (input) input.value = "";
  };

  const addBankDynamicField = () => {
    const newField = { id: uuidv4(), key: "", value: "" };
    setBankDynamicFields((prev) => [...prev, newField]);
  };

  const updateBankDynamicField = (id, field, value) => {
    setBankDynamicFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  };

  const removeBankDynamicField = (id) => {
    setBankDynamicFields((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSignatureNameChange = (e) => {
    setSignatureData((prev) => ({ ...prev, signer_name: e.target.value }));
  };

  const handleSignatureUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSignatureData((prev) => ({
          ...prev,
          signature_image: e.target.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeSignatureImage = () => {
    setSignatureData((prev) => ({ ...prev, signature_image: null }));
    const input = document.getElementById("signature-upload");
    if (input) input.value = "";
  };

  const addSignatureDynamicField = () => {
    const newField = { id: uuidv4(), key: "", value: "" };
    setSignatureData((prev) => ({
      ...prev,
      dynamic_fields: [...prev.dynamic_fields, newField],
    }));
  };

  const updateSignatureDynamicField = (id, field, value) => {
    setSignatureData((prev) => ({
      ...prev,
      dynamic_fields: prev.dynamic_fields.map((f) =>
        f.id === id ? { ...f, [field]: value } : f
      ),
    }));
  };

  const removeSignatureDynamicField = (id) => {
    setSignatureData((prev) => ({
      ...prev,
      dynamic_fields: prev.dynamic_fields.filter((f) => f.id !== id),
    }));
  };

  const handleNotesChange = (e) => {
    setNotes(e.target.value);
  };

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
    const hasGSTColumns = tableColumns.some((col) =>
      col.name.endsWith("_rate")
    );

    if (hasGSTColumns) {
      cgstTotal = tableRows.reduce(
        (sum, row) =>
          sum +
          ((parseFloat(row.amount) || 0) * (parseFloat(row.cgst_rate) || 0)) /
            100,
        0
      );
      sgstTotal = tableRows.reduce(
        (sum, row) =>
          sum +
          ((parseFloat(row.amount) || 0) * (parseFloat(row.sgst_rate) || 0)) /
            100,
        0
      );
      igstTotal = tableRows.reduce(
        (sum, row) =>
          sum +
          ((parseFloat(row.amount) || 0) * (parseFloat(row.igst_rate) || 0)) /
            100,
        0
      );
      // cess if present
    }

    // Legacy GST calculation (fallback if old GST system is still used)
    const legacyGstAmount =
      formData.gst_enabled && !hasGSTColumns
        ? subtotal * (formData.gst_percentage / 100)
        : 0;

    // Total GST amount
    const totalGstAmount =
      cgstTotal + sgstTotal + igstTotal + cessTotal + legacyGstAmount;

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
    };
  };


  const handleSubmit = async (e) => {
    // e.preventDefault();
    if (!formData.template_name) {
      return toast.error("Template Name is required");
    }

    const dynamicFieldsObject = dynamicFields.reduce((acc, field) => {
      if (field.key.trim()) acc[field.key.trim()] = field.value.trim();
      return acc;
    }, {});
    const billedByDynamicObject = billedByDynamicFields.reduce((acc, field) => {
      if (field.key.trim()) acc[field.key.trim()] = field.value.trim();
      return acc;
    }, {});
    const billedToDynamicObject = billedToDynamicFields.reduce((acc, field) => {
      if (field.key.trim()) acc[field.key.trim()] = field.value.trim();
      return acc;
    }, {});
    const shippedFromObject = shippedFromFields.reduce((acc, field) => {
      if (field.key.trim()) acc[field.key.trim()] = field.value.trim();
      return acc;
    }, {});
    const shippedToObject = shippedToFields.reduce((acc, field) => {
      if (field.key.trim()) acc[field.key.trim()] = field.value.trim();
      return acc;
    }, {});
    const transportObject = transportFields.reduce((acc, field) => {
      if (field.key.trim()) acc[field.key.trim()] = field.value.trim();
      return acc;
    }, {});
    const bankDynamicObject = bankDynamicFields.reduce((acc, field) => {
      if (field.key.trim()) {
        acc.push({
          label: field.key.trim(),
          value: field.value.trim(),
          type: "text",
          required: false,
        });
      }
      return acc;
    }, []);
    const signatureDynamicObject = signatureData.dynamic_fields.reduce(
      (acc, field) => {
        if (field.key.trim()) {
          acc.push({
            label: field.key.trim(),
            value: field.value.trim(),
            type: "text",
            required: false,
          });
        }
        return acc;
      },
      []
    );

    const finalFormData = {
      ...formData,
      businessId:cookies.bid,
      header_fields: { ...formData.header_fields, ...dynamicFieldsObject },
      billed_by: { ...formData.billed_by, ...billedByDynamicObject },
      billed_to: { ...formData.billed_to, ...billedToDynamicObject },
      shipped_from: shippedFromObject,
      shipped_to: shippedToObject,
      transport_details: transportObject,
      bank_details: {
        bank_name: bankDetails.bank_name,
        bank_number: bankDetails.bank_number,
        bank_ifsc: bankDetails.bank_ifsc,
        bank_branch: bankDetails.bank_branch,
        bank_swift: bankDetails.bank_swift,
        qr_code: bankDetails.qr_code,
        dynamic_fields: bankDynamicObject,
        qr_note: qrNote,
      },
      signature_details: {
        signer_name: signatureData.signer_name,
        signature_image: signatureData.signature_image,
        dynamic_fields: signatureDynamicObject,
      },
      // NEW: Notes
      notes: notes,
      discount: discount,
      additional_charges: additionalCharges.map(({ id, ...rest }) => rest),
      table_columns: tableColumns,
      table_rows: tableRows,
      // totals_config: calculateTotals(),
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

  const addDynamicField = () => {
    const newField = { id: uuidv4(), key: "", value: "" };
    setDynamicFields((prev) => [...prev, newField]);
  };

  const updateDynamicField = (id, field, value) => {
    setDynamicFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  };

  const removeDynamicField = (id) => {
    setDynamicFields((prev) => prev.filter((f) => f.id !== id));
  };

  const addBilledByDynamicField = () => {
    const newField = { id: uuidv4(), key: "", value: "" };
    setBilledByDynamicFields((prev) => [...prev, newField]);
  };

  const updateBilledByDynamicField = (id, field, value) => {
    setBilledByDynamicFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  };

  const removeBilledByDynamicField = (id) => {
    setBilledByDynamicFields((prev) => prev.filter((f) => f.id !== id));
  };

  const addBilledToDynamicField = () => {
    const newField = { id: uuidv4(), key: "", value: "" };
    setBilledToDynamicFields((prev) => [...prev, newField]);
  };

  const updateBilledToDynamicField = (id, field, value) => {
    setBilledToDynamicFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  };

  const removeBilledToDynamicField = (id) => {
    setBilledToDynamicFields((prev) => prev.filter((f) => f.id !== id));
  };

  const addShippedFromField = () => {
    const newField = { id: uuidv4(), key: "", value: "" };
    setShippedFromFields((prev) => [...prev, newField]);
  };

  const updateShippedFromField = (id, field, value) => {
    setShippedFromFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  };

  const removeShippedFromField = (id) => {
    setShippedFromFields((prev) => prev.filter((f) => f.id !== id));
  };

  const addShippedToField = () => {
    const newField = { id: uuidv4(), key: "", value: "" };
    setShippedToFields((prev) => [...prev, newField]);
  };

  const updateShippedToField = (id, field, value) => {
    setShippedToFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  };

  const removeShippedToField = (id) => {
    setShippedToFields((prev) => prev.filter((f) => f.id !== id));
  };

  const addTransportField = () => {
    const newField = { id: uuidv4(), key: "", value: "" };
    setTransportFields((prev) => [...prev, newField]);
  };

  const updateTransportField = (id, field, value) => {
    setTransportFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  };

  const removeTransportField = (id) => {
    setTransportFields((prev) => prev.filter((f) => f.id !== id));
  };

  const addTableRow = () => {
    const newRow = {
      id: uuidv4(),
      ...tableColumns.reduce((acc, col) => ({ ...acc, [col.name]: "" }), {}),
    };
    setTableRows((prev) => [...prev, newRow]);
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

  const updateTableRow = (id, field, value) => {
    setTableRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const updatedRow = { ...row, [field]: value };

        // Handle formula columns using evaluateFormula function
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
  const removeTableRow = (id) => {
    setTableRows((prev) => prev.filter((row) => row.id !== id));
  };

  const addTempTableColumn = () => {
    const newColumn = {
      id: uuidv4(),
      name: "",
      abbreviation: "",
      type: "number",
      order: tempTableColumns.length + 1,
    };
    setTempTableColumns((prev) => [...prev, newColumn]);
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

  const updateTempTableColumn = (
    columnId,
    field,
    value,
    shouldValidate = false
  ) => {
    console.log("Formula :", columnId, field, value, shouldValidate);

    setTempTableColumns((prev) =>
      prev.map((col) => {
        if (col.id === columnId) {
          if (field === "formula" && value && shouldValidate) {
            console.log("Entering to Validate");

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

  const removeTempTableColumn = (id) => {
    setTempTableColumns((prev) => prev.filter((col) => col.id !== id));
  };

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    if (draggedIndex === null) return;

    const newColumns = [...tempTableColumns];
    const draggedItem = newColumns[draggedIndex];
    newColumns.splice(draggedIndex, 1);
    newColumns.splice(dropIndex, 0, draggedItem);

    setTempTableColumns(
      newColumns.map((col, index) => ({ ...col, order: index + 1 }))
    );
    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const saveTableColumns = () => {
    setTableColumns(tempTableColumns);
    setIsModalopen(false);
  };

  const cancelColumnChanges = () => {
    setTempTableColumns([...tableColumns]);
    setIsModalopen(false);
  };

  const getCompleteTemplateData = () => {
    return formData;
  };

  const loadTemplate = (template) => {

    console.log("Template Name :",template);
    
    if (selectedTemplate === template) return;
    setSelectedTemplate(template);

    setSignatureData({
      signer_name: "",
      signature_image: null,
      dynamic_fields: [],
    });

    let newFormData = { ...formData };
    let newDynamicFields = [];
    let newBilledByDynamicFields = [];
    let newBilledToDynamicFields = [];
    let newTableRows = [];
    let newTableColumns=[];
let maxOrder = 1;

    if (template === "domestic") {
      newTableColumns.push(  {
        id: uuidv4(),
        name: "description",
        abbreviation: "Particulars",
        type: "text",
        readOnly: true,
           order: ++maxOrder,
      },);
            newTableColumns.push({
    id: uuidv4(),
    name: "hsn_sac",
    abbreviation: "HSN/SAC",
    type: "text",
    order: ++maxOrder,
  });
  newTableColumns.push({
        id: uuidv4(),
        name: "quantity",
        abbreviation: "Quantity",
        type: "number",
        readOnly: true,
          order: ++maxOrder,
      },);
        newTableColumns.push( {
        id: uuidv4(),
        name: "rate",
        abbreviation: "Rate",
        type: "number",
        readOnly: true,
        order: ++maxOrder,
      },);
      newTableColumns.push({
        id: uuidv4(),
        name: "cgst_rate",
        abbreviation: "CGST %",
        type: "number",
        order: ++maxOrder,
      });
      newTableColumns.push({
        id: uuidv4(),
        name: "sgst_rate",
        abbreviation: "SGST %",
        type: "number",
        order: ++maxOrder,
      });
      newTableColumns.push({
        id: uuidv4(),
        name: "igst_rate",
        abbreviation: "IGST %",
        type: "number",
        order: ++maxOrder,
      });
        newTableColumns.push({
        id: uuidv4(),
        name: "amount",
        abbreviation: "Amount",
        type: "formula",
        formula: "quantity * rate",
        readOnly: true,
        order: ++maxOrder,
      },);

    }else if(template === "domestic-non-gst" || template === "custom" || template === "international"){
      newTableColumns.push(  {
        id: uuidv4(),
        name: "description",
        abbreviation: "Particulars",
        type: "text",
        readOnly: true,
           order: ++maxOrder,
      });
  newTableColumns.push({
        id: uuidv4(),
        name: "quantity",
        abbreviation: "Quantity",
        type: "number",
        readOnly: true,
          order: ++maxOrder,
      });
        newTableColumns.push( {
        id: uuidv4(),
        name: "rate",
        abbreviation: "Rate",
        type: "number",
        readOnly: true,
        order: ++maxOrder,
      });
        newTableColumns.push({
        id: uuidv4(),
        name: "amount",
        abbreviation: "Amount",
        type: "formula",
        formula: "quantity * rate",
        readOnly: true,
        order: ++maxOrder,
      },);

    }

    newFormData.template_name = `${
      template.charAt(0).toUpperCase() + template.slice(1)
    } Invoice Template`;
    newFormData.header_title = "Tax Invoice";
    newFormData.header_subtitle = "Invoice for Services Rendered";
    newFormData.header_fields.invoice_no = "INV-001";
    newFormData.terms_conditions =
      "Payment is due within 30 days.\nPlease make payment to the account details provided.\nThank you for your business.";

    newDynamicFields = [
      { id: uuidv4(), key: "Date", value: "2025-08-11" },
      { id: uuidv4(), key: "Due Date", value: "2025-09-10" },
    ];

    newTableRows = [
      {
        id: uuidv4(),
        description: "Product A - High Quality Item",
        quantity: 1,
        rate: 1000,
        amount: 1000,
        hsn_sac: "1234",
        ...(template === "domestic"
          ? { cgst_rate: 9, sgst_rate: 9, igst_rate: 18 }
          : template === "domestic-non-gst" || template === "international"
          ? {}
          : { igst_rate: 18 }),
      },
      {
        id: uuidv4(),
        description: "Service B - Consultation",
        quantity: 2,
        rate: 500,
        amount: 1000,
        hsn_sac: "9987",
        ...(template === "domestic"
          ? { cgst_rate: 9, sgst_rate: 9, igst_rate: 18 }
          : template === "domestic-non-gst" || template === "international"
          ? {}
          : { igst_rate: 18 }),
      },
    ];

    switch (template) {
      case "domestic":
        newFormData.billed_by = {
          business_name: "My Indian Company Pvt Ltd",
          gst_number: "",
        };
        newFormData.billed_to = {
          client_name: "Domestic Client Inc",
          gst_number: "",
          place_of_supply: "",
        };
        newFormData.currency = "INR";
        newBilledByDynamicFields = [
          {
            id: uuidv4(),
            key: "Address",
            value: "123 Main St, Mumbai, Maharashtra 400001",
          },
          { id: uuidv4(), key: "Phone", value: "+91 9876543210" },
          { id: uuidv4(), key: "Email", value: "info@mycompany.in" },
        ];
        newBilledToDynamicFields = [
          {
            id: uuidv4(),
            key: "Address",
            value: "456 Client Rd, Pune, Maharashtra 411001",
          },
          { id: uuidv4(), key: "Phone", value: "+91 8765432109" },
          { id: uuidv4(), key: "Email", value: "contact@client.in" },
        ];
        setBankDetails({
          bank_name: "State Bank of India",
          bank_number: "12345678901",
          bank_ifsc: "SBIN0001234",
          bank_branch: "",
          bank_swift: "",
          qr_code: null,
        });
        break;
      case "domestic-non-gst":
        newFormData.billed_by = {
          business_name: "My Indian Company Pvt Ltd",
          // gst_number: "27ABCDE1234F1Z5",
        };
        newFormData.billed_to = {
          client_name: "Non-Domestic Client Corp",
          // gst_number: "29KLMNO9876P2Q3",
          place_of_supply: "",
        };
        newFormData.currency = "INR";
        newBilledByDynamicFields = [
          {
            id: uuidv4(),
            key: "Address",
            value: "123 Main St, Mumbai, Maharashtra 400001",
          },
          { id: uuidv4(), key: "Phone", value: "+91 9876543210" },
          { id: uuidv4(), key: "Email", value: "info@mycompany.in" },
        ];
        newBilledToDynamicFields = [
          {
            id: uuidv4(),
            key: "Address",
            value: "789 Other St, Bangalore, Karnataka 560001",
          },
          { id: uuidv4(), key: "Phone", value: "+91 7654321098" },
          { id: uuidv4(), key: "Email", value: "support@nonclient.in" },
        ];
        setBankDetails({
          bank_name: "State Bank of India",
          bank_number: "12345678901",
          bank_ifsc: "SBIN0001234",
          bank_branch: "",
          bank_swift: "",
          qr_code: null,
        });
        break;
      case "international":
        newFormData.billed_by = {
          business_name: "My Global Company Ltd",
          gst_number: "",
        };
        newFormData.billed_to = {
          client_name: "International Partner LLC",
          gst_number: "",
          place_of_supply: "",
        };
        newFormData.currency = "USD";
        newBilledByDynamicFields = [
          {
            id: uuidv4(),
            key: "Address",
            value: "123 Global Ave, New York, NY 10001, USA",
          },
          { id: uuidv4(), key: "Phone", value: "+1 123-456-7890" },
          { id: uuidv4(), key: "Email", value: "info@globalcompany.com" },
        ];
        newBilledToDynamicFields = [
          {
            id: uuidv4(),
            key: "Address",
            value: "456 Partner Blvd, London, SW1A 1AA, UK",
          },
          { id: uuidv4(), key: "Phone", value: "+44 20 1234 5678" },
          { id: uuidv4(), key: "Email", value: "contact@partner.uk" },
        ];
        setBankDetails({
          bank_name: "State Bank of India",
          bank_number: "12345678901",
          bank_ifsc: "SBIN0001234",
          bank_branch: "",
          bank_swift: "",
          qr_code: null,
        });
        setAdditionalCharges([
          {
            id: uuidv4(),
            name: "VAT",
            type: "percentage",
            value: 5
          }
        ]);
        setIsAdditionalOpen(true);
        break;
      case "custom":
        newFormData = {
          template_name: "Custom Template",
          header_title: "",
          header_subtitle: "",
          header_fields: { invoice_no: "" },
          billed_by: {
            business_name: "",
            gst_number: "",
          },
          billed_to: {
            client_name: "",
            gst_number: "",
            place_of_supply: "",
          },
          is_shipped_true: false,
          currency: "USD",
          terms_conditions: "",
          company_logo: null,
        };
        newDynamicFields = [];
        newBilledByDynamicFields = [];
        newBilledToDynamicFields = [];
        newTableRows = [];
        setBankDetails({
          bank_name: "",
          bank_number: "",
          bank_ifsc: "",
          bank_branch: "",
          bank_swift: "",
          qr_code: null,
        });
        break;
      default:
        break;
    }

    setFormData(newFormData);
    setDynamicFields(newDynamicFields);
    setBilledByDynamicFields(newBilledByDynamicFields);
    setBilledToDynamicFields(newBilledToDynamicFields);
    setTableRows(newTableRows);
    setTableColumns(newTableColumns);
    setTempTableColumns(newTableColumns);
    setDiscount({ type: "percentage", value: 0 });
  };

  const loadSavedTemplate = (template) => {
    setSelectedTemplate(template.id);
    const { data } = template;
    // setFormData(data.formData);
    setDynamicFields(data.dynamicFields);
    setBilledByDynamicFields(data.billedByDynamicFields);
    setBilledToDynamicFields(data.billedToDynamicFields);
    setShippedFromFields(data.shippedFromFields || []);
    setShippedToFields(data.shippedToFields || []);
    setTransportFields(data.transportFields || []);
    setTableColumns(data.tableColumns);
    setTempTableColumns(data.tableColumns);
    setTableRows(data.tableRows);

    setFormData((prev) => ({
      ...prev,
      dynamicFields: template.newDynamicFields || [],
      billedByDynamicFields: template.newBilledByDynamicFields || [],
      billedToDynamicFields: template.newBilledToDynamicFields || [],
      tableRows: template.newTableRows || [],
      tableColumns: template.newTableColumns || [],
    }));
  };

  const handleConfigureGST = () => {
    let taxType = "none";

    if (selectedTemplate === "domestic") {
      taxType = "cgst_sgst"; // Domestic always uses CGST + SGST
    } else if (
      selectedTemplate === "domestic-non-gst" ||
      selectedTemplate === "international"
    ) {
      taxType = "igst"; // Non-domestic and international both use IGST
    }

    const taxColumnsToRemove = ["cgst_rate", "sgst_rate", "igst_rate"];

    setTableColumns((prev) => {
      let filtered = prev.filter((c) => !taxColumnsToRemove.includes(c.name));
      let maxOrder = Math.max(...filtered.map((c) => c.order), 0);

      let newColumns = [];

      if (taxType === "cgst_sgst") {
        newColumns.push({
          id: uuidv4(),
          name: "cgst_rate",
          abbreviation: "CGST %",
          type: "number",
          order: ++maxOrder,
        });
        newColumns.push({
          id: uuidv4(),
          name: "sgst_rate",
          abbreviation: "SGST %",
          type: "number",
          order: ++maxOrder,
        });
      } else {
        newColumns.push({
          id: uuidv4(),
          name: "igst_rate",
          abbreviation: "IGST %",
          type: "number",
          order: ++maxOrder,
        });
      }

      return [...filtered, ...newColumns];
    });
  };

  const handleDiscountTypeChange = (e) => {
    setDiscount((prev) => ({ ...prev, type: e.target.value }));
  };

  const handleDiscountValueChange = (e) => {
    setDiscount((prev) => ({ ...prev, value: e.target.value }));
  };

  const addAdditionalCharge = () => {
    const newCharge = { id: uuidv4(), name: "", type: "number", value: "" };
    setAdditionalCharges((prev) => [...prev, newCharge]);
  };

  const updateAdditionalCharge = (id, field, value) => {
    setAdditionalCharges((prev) =>
      prev.map((charge) =>
        charge.id === id ? { ...charge, [field]: value } : charge
      )
    );
  };

  const removeAdditionalCharge = (id) => {
    setAdditionalCharges((prev) => prev.filter((charge) => charge.id !== id));
  };

  return (
    <>
      <style>{`
        /* Base Layout Styles - 67% Scale */
        .main-container {
          min-height: 100vh;
          background: #f8fafc;
          padding: 0.67rem;
          zoom: 0.80;
        }

        .content-wrapper {
          max-width: 80rem;
          margin: 0 auto;
          position: relative;
        }

        .form-area {
          padding: 0.67rem;
        }

        .main-heading {
          font-size: 1.255rem;
          line-height: 1.508rem;
          font-weight: 700;
          color: #111827;
          margin-bottom: 1.005rem;
          margin-top: 0.503rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        /* Choose Template Button */
        .choose-template-button {
          display: flex;
          align-items: center;
          gap: 0.335rem;
          padding: 0.201rem 0.469rem;
          font-size: 0.503rem;
          background: #2e51c9;
          color: white;
          border: none;
          border-radius: 0.335rem;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s ease-in-out;
          box-shadow: 0 2.68px 4.02px rgba(0, 0, 0, 0.1);
        }

        .choose-template-button:hover {
          background: #1e40af;
          transform: translateY(-1.34px);
          box-shadow: 0 4.02px 8.04px rgba(0, 0, 0, 0.15);
        }

        /* Form Container */
        .form-container {
          background: #ffffff;
          border-radius: 0.67rem;
          border: 1.34px solid #e5e7eb;
          box-shadow: 0 16.75px 33.5px -8.04px rgba(0, 0, 0, 0.25);
          padding: 1.34rem;
          margin-bottom: 1.34rem;
        }

        /* Top Section Layout */
        .top-section-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.34rem;
          marginBottom: 1.34rem;
        }

        .left-section {
          display: flex;
          flex-direction: column;
          gap: 1.005rem;
        }

        .right-section {
          display: flex;
          align-items: flex-start;
          justify-content: flex-end;
        }

        .right-section .section-container {
          width: auto;
          min-width: 268px;
          margin-bottom: 0;
        }

        .basic-info-section {
          display: flex;
          flex-direction: column;
          gap: 0.67rem;
        }

        .basic-info-field {
          width: 100%;
        }

        /* Header Fields Content */
        .header-fields-content {
          display: flex;
          flex-direction: column;
          gap: 0.67rem;
        }

        .header-field-item {
          width: 100%;
        }

        /* Logo Upload Styles */
        .logo-upload-area {
          position: relative;
          width: 100%;
        }

        .logo-input {
          display: none;
        }

        .logo-upload-label {
          display: block;
          padding: 1.005rem 0.67rem;
          border: 1.34px dashed #2e51c9;
          border-radius: 0.503rem;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          background: #f8faff;
          width: 100%;
        }

        .logo-upload-label:hover {
          background: rgba(46, 81, 201, 0.05);
          border-color: #1e40af;
        }

        .upload-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.335rem;
          color: #2e51c9;
        }

        .upload-icon {
          width: 1.005rem;
          height: 1.005rem;
        }

        /* Logo Preview Styles */
        .logo-preview-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.67rem;
          padding: 0.67rem;
          border: 1.34px solid #2e51c9;
          border-radius: 0.503rem;
          background: white;
        }

        .logo-preview {
          max-width: 100.5px;
          max-height: 67px;
          width: auto;
          height: auto;
          object-fit: contain;
          border-radius: 0.335rem;
          box-shadow: 0 1.34px 5.5px rgba(0, 0, 0, 0.1);
        }

        .logo-actions {
          display: flex;
          gap: 0.335rem;
          flex-wrap: wrap;
          justify-content: center;
        }

        .logo-actions .btn-small {
          font-size: 0.503rem;
          padding: 0.168rem 0.335rem;
        }

        .field-actions {
          display: flex;
          align-items: center;
          gap: 0.335rem;
        }

        .two-column-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1.34rem;
          margin-bottom: 1.34rem;
        }

        .one-column-grid {
          display: grid;
          grid-template-columns: repeat(1, minmax(0, 1fr));
          gap: 0.67rem;
          margin-bottom: 0.67rem;
        }

        @media (min-width: 768px) {
          .one-column-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        /* Input Styles */
        .input-field,
        .dropdown-field {
          padding: 0.503rem 0.67rem;
          border: 1.34px solid #e5e7eb;
          border-radius: 0.503rem;
          transition: all 0.2s ease-in-out;
        }

        .input-field:focus,
        .dropdown-field:focus {
          outline: none;
          border-color: #2e51c9;
          box-shadow: 0 0 0 2.68px rgba(46, 81, 201, 0.1);
        }

        .checkbox-field {
          height: 0.838rem;
          width: 0.838rem;
          color: #2e51c9;
          border: 0.67px solid #d1d5db;
          border-radius: 0.168px;
        }

        .checkbox-field:focus {
          outline: none;
          box-shadow: 0 0 0 1.34px rgba(46, 81, 201, 0.5);
        }

        /* Section Containers */
        .section-container {
          background: white;
          border-radius: 0.67rem;
          border: 1.34px solid #e5e7eb;
          box-shadow: 0 6.7px 16.75px rgba(0, 0, 0, 0.1);
          padding: 1.005rem;
          margin-bottom: 1.34rem;
          background: white;
        }

        .section-content {
          position: relative;
          z-index: 10;
        }

        /* Billed By Section */
        .billed-by-section {
          background: white;
          border-color: #2e51c9;
        }

        /* Billed To Section */
        .billed-to-section {
          background: white;
          border-color: #2e51c9;
        }

        /* Shipped From Section */
        .shipped-from-section {
          background: white;
          border-color: #2e51c9;
        }

        /* Shipped To Section */
        .shipped-to-section {
          background: white;
          border-color: #2e51c9;
        }

        /* Transport Section */
        .transport-section {
          background: white;
          border-color: #2e51c9;
        }

        /* Section Headers */
        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.005rem;
        }

        .section-title-wrapper {
          display: flex;
          align-items: center;
          gap: 0.503rem;
        }

        .section-icon {
          width: 1.675rem;
          height: 1.675rem;
          border-radius: 0.503rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .section-title {
          font-size: 0.838rem;
          line-height: 1.173rem;
          font-weight: 700;
          color: #111827;
        }

        .section-divider {
          margin-bottom: 0.67rem;
        }

        /* Button Styles */
        .btn-base {
          display: inline-flex;
          align-items: center;
          gap: 0.335rem;
          padding: 0.335rem 0.503rem;
          font-weight: 600;
          border: none;
          border-radius: 0.503rem;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          text-decoration: none;
        }

        .btn-base:hover {
          transform: scale(1.05);
        }

        .btn-primary {
          background: #2e51c9;
          color: white;
        }

        .btn-primary:hover {
          background: #1e40af;
        }

        .btn-secondary {
          background: #6b7280;
          color: white;
        }

        .btn-secondary:hover {
          background: #4b5563;
        }

        .btn-success {
          background: #2e51c9;
          color: white;
        }

        .btn-success:hover {
          background: #1e40af;
        }

        .btn-danger {
          background: white;
          border: 1.34px solid #2e51c9;
          color: #2e51c9;
        }

        .btn-purple {
          background: #2e51c9;
          color: white;
        }

        .btn-purple:hover {
          background: #1e40af;
        }

        .btn-green {
          background: #2e51c9;
          color: white;
        }

        .btn-green:hover {
          background: #1e40af;
        }

        .btn-orange {
          background: #2e51c9;
          color: white;
        }

        .btn-orange:hover {
          background: #1e40af;
        }

        .btn-teal {
          background: #2e51c9;
          color: white;
        }

        .btn-teal:hover {
          background: #1e40af;
        }

        .btn-indigo {
          background: #2e51c9;
          color: white;
        }

        .btn-indigo:hover {
          background: #1e40af;
        }

        /* Specific Button Sizes */
        .btn-small {
          font-size: 0.586rem;
          line-height: 0.838rem;
        }

        .btn-large {
          padding: 0.67rem 2.01rem;
          font-size: 0.838rem;
          line-height: 1.173rem;
          font-weight: 700;
          border-radius: 0.67rem;
          box-shadow: 0 16.75px 33.5px -8.04px rgba(0, 0, 0, 0.25);
        }

        /* Field Row Styles */
        .field-row {
          display: flex;
          align-items: center;
          gap: 0.67rem;
          margin-bottom: 0.67rem;
        }

        .field-row-actions {
          display: flex;
          gap: 0.335rem;
        }

        /* Table Styles */
        .table-section {
          background: #ffffff;
          border-radius: 0.67rem;
          border: 1.34px solid #e5e7eb;
          box-shadow: 0 16.75px 33.5px -8.04px rgba(0, 0, 0, 0.25);
          padding: 1.005rem;
          margin-bottom: 1.34rem;
        }

        .table-header {
          display: flex;
          gap: 0.503rem;
          margin-bottom: 0.503rem;
          padding: 0.503rem;
          background: #2e51c9;
          border-radius: 0.503rem;
        }

        .table-header-cell {
          flex: 1;
          color: white;
          font-weight: 600;
          font-size: 0.586rem;
          line-height: 0.838rem;
        }

        .table-header-actions {
          width: 3.35rem;
          color: white;
          font-weight: 600;
          font-size: 0.586rem;
          line-height: 0.838rem;
          text-align: center;
        }

        .table-row {
          display: flex;
          gap: 0.503rem;
          margin-bottom: 0.503rem;
          align-items: center;
          padding: 0.335rem;
          border-radius: 0.335rem;
          transition: all 0.2s ease-in-out;
        }

        .table-row:hover {
          background: rgba(46, 81, 201, 0.1);
        }

        .table-row:nth-child(even) {
          background: #f9fafb;
        }

        .table-row:nth-child(odd) {
          background: #ffffff;
        }

        .table-cell {
          flex: 1;
        }

        .table-cell input {
          width: 100%;
          padding: 0.335rem 0.503rem;
          border: 1.34px solid #e5e7eb;
          border-radius: 0.335rem;
          transition: all 0.2s ease-in-out;
        }

        .table-cell input:focus {
          outline: none;
          border-color: #2e51c9;
          border-shadow: 0 0 0 1.34px rgba(46, 81, 201, 0.1);
        }

        .table-cell input:read-only {
          background: #f3f4f6;
          cursor: not-allowed;
        }

        .table-actions {
          width: 3.35rem;
          display: flex;
          justify-content: center;
        }

        .empty-table {
          text-align: center;
          padding: 2.01rem 0;
          color: #6b7280;
          background: #f9fafb;
          border-radius: 0.503rem;
        }

        .empty-table-title {
          font-size: 0.838rem;
          line-height: 1.173rem;
          font-weight: 600;
          margin-bottom: 0.67rem;
        }

        .empty-table-icon {
          width: 2.68rem;
          height: 2.68rem;
          margin: 0 auto 0.67rem;
          opacity: 0.5;
        }

        /* Terms Section */
        .terms-section {
          background: #ffffff;
          border-radius: 0.67rem;
          border: 1.34px solid #e5e7eb;
          box-shadow: 0 16.75px 33.5px -8.04px rgba(0, 0, 0, 0.25);
          padding: 1.005rem;
          margin-bottom: 1.34rem;
        }

        .terms-header {
          display: flex;
          align-items: center;
          gap: 0.503rem;
          margin-bottom: 1.005rem;
        }

        .terms-title {
          font-size: 0.753rem;
          line-height: 1.173rem;
          font-weight: 600;
          color: #111827;
        }

        .terms-textarea {
          width: 100%;
          padding: 0.67rem 1.005rem;
          border: 1.34px solid #e5e7eb;
          border-radius: 0.503rem;
          transition: all 0.2s ease-in-out;
          min-height: 5.025rem;
          resize: vertical;
        }

        .terms-textarea:focus {
          outline: none;
          border-color: #2e51c9;
          box-shadow: 0 0 0 2.68px rgba(46, 81, 201, 0.1);
        }

        /* Submit Section */
        .submit-section {
          text-align: end;
          margin-bottom: 1.34rem;
        }

        /* PDF Generator */
        .pdf-generator {
          margin-top: 1.005rem;
          display: flex;
          gap: 0.67rem;
          justify-content: center;
          padding: 1.005rem;
          background: #f8fafc;
          border-radius: 0.67rem;
          border: 1.34px solid #e5e7eb;
        }

        .pdf-button {
          padding: 0.201rem 0.469rem;
          background: #2e51c9;
          color: white;
          border: none;
          border-radius: 0.335rem;
          cursor: pointer;
          transition:all 0.2s ease-in-out;
          font-size: 0.503rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 0.335rem;
          box-shadow: 0 2.68px 4.02px rgba(0, 0, 0, 0.1);
        }

        .pdf-button:hover {
          background: #1e40af;
          transform: translateY(-1.34px);
          box-shadow: 0 4.02px 8.04px rgba(0, 0, 0, 0.15);
        }

        .pdf-button:active {
          transform: translateY(0);
        }

        .pdf-button:disabled {
          background: #9ca3af;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 50;
        }

        .modal-container {
          background: white;
          border-radius: 0.67rem;
          box-shadow: 0 16.75px 33.5px -8.04px rgba(0, 0, 0, 0.25);
        }

        /* Modal Content */
        .modal-content {
          padding: 1.005rem;
        }

        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.005rem;
        }

        .modal-title {
          font-size: 1.005rem;
          line-height: 1.34rem;
          font-weight: 700;
          color: #111827;
        }

        .modal-tip {
          background: rgba(46, 81, 201, 0.05);
          padding: 0.67rem;
          border-radius: 0.503rem;
          border: 0.67px solid rgba(46, 81, 201, 0.2);
          margin-bottom: 1.005rem;
        }

        .modal-tip p {
          font-size: 0.586rem;
          line-height: 0.838rem;
          color: #2e51c9;
          margin: 0;
        }

        /* Draggable Column List */
        .column-list {
          max-height: 16.08rem;
          overflow-y: auto;
          margin-bottom: 1.005rem;
        }

        .column-item {
          display: flex;
          align-items: end;
          gap: 0.67rem;
          padding: 0.67rem;
          background: white;
          border: 1.34px solid #e5e7eb;
          border-radius: 0.503rem;
          cursor: move;
          transition: all 0.2s ease-in-out;
          margin-bottom: 0.67rem;
        }

        .column-item:hover {
          box-shadow: 0 6.7px 16.75px rgba(0, 0, 0, 0.1);
          border-color: #d1d5db;
        }

        .column-item.dragging {
          box-shadow: 0 16.75px 33.5px -8.04px rgba(0, 0, 0, 0.25);
          background: rgba(46, 81, 201, 0.05);
          border-color: rgba(46, 81, 201, 0.3);
        }

        .drag-handle {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 1.34rem;
          color: #9ca3af;
          cursor: move;
        }

        .drag-handle-icon {
          font-size: 0.753rem;
          line-height: 1.173rem;
        }

        .drag-handle-order {
          font-size: 0.503rem;
          line-height: 0.67rem;
          font-weight: 600;
        }

        .column-field {
          flex: 1;
        }

        .column-field-double {
          flex: 2;
        }

        .column-field label {
          display: block;
          font-size: 0.586rem;
          line-height: 0.838rem;
          font-weight: 600;
          color: #374151;
          margin-bottom: 0.335rem;
        }

        .column-field input,
        .column-field select {
          width: 100%;
          padding: 0.335rem 0.67rem;
          border: 1.34px solid #e5e7eb;
          border-radius: 0.335rem;
          transition: all 0.2s ease-in-out;
        }

        .column-field input:focus,
        .column-field select:focus {
          outline: none;
          border-color: #2e51c9;
          box-shadow: 0 0 0 1.34px rgba(46, 81, 201, 0.1);
        }

        .formula-fields {
          display: flex;
          gap: 0.503rem;
          flex: 2;
        }

        /* Modal Footer */
        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 0.503rem;
          padding-top: 0.67rem;
          border-top: 1.34px solid #e5e7eb;
        }

        /* Checkbox Label */
        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 0.67rem;
          cursor: pointer;
          margin-bottom: 1.005rem;
        }

        .checkbox-wrapper {
          position: relative;
        }

        .checkbox-content {
          display: flex;
          align-items: center;
          gap: 0.503rem;
        }

        .checkbox-text {
          font-size: 0.753rem;
          line-height: 1.173rem;
          font-weight: 600;
          color: #111827;
        }

        /* Template Sidebar Styles */
        .template-sidebar-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          z-index: 100;
          display: flex;
          justify-content: flex-end;
        }

        .template-sidebar {
          width: 268px;
          background: white;
          overflow-y: auto;
          box-shadow: -2.68px 0 4.02px rgba(0, 0, 0, 0.1);
        }

        .template-sidebar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.005rem;
          border-bottom: 1.34px solid #e5e7eb;
          background: #2e51c9;
          color: white;
        }

        .template-sidebar-header h3 {
          color: white !important;
          margin: 0;
          font-size: 0.838rem;
          font-weight: 700;
        }

        .template-sidebar-close {
          background: none;
          border: none;
          color: white;
          cursor: pointer;
          padding: 0.335rem;
          border-radius: 0.335rem;
          transition: background 0.2s;
        }

        .template-sidebar-close:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .template-sidebar-content {
          padding: 1.005rem;
        }

        .template-section {
          margin-bottom: 1.34rem;
        }

        .template-section h4 {
          font-size: 0.753rem;
          font-weight: 600;
          color: #111827;
          margin-bottom: 0.67rem;
          padding-bottom: 0.335rem;
          border-bottom: 0.67px solid #e5e7eb;
        }

        .template-options {
          display: flex;
          flex-direction: column;
          gap: 0.503rem;
        }

        .template-option {
          display: flex;
          align-items: flex-start;
          gap: 0.67rem;
          padding: 0.67rem;
          border: 1.34px solid #e5e7eb;
          border-radius: 0.503rem;
          background: white;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          text-align: left;
          width: 100%;
        }

        .template-option:hover {
          border-color: #2e51c9;
          box-shadow: 0 2.68px 4.02px rgba(0, 0, 0, 0.1);
        }

        .template-option.active {
          border-color: #2e51c9;
          background: rgba(46, 81, 201, 0.05);
        }

        .template-option strong {
          display: block;
          color: #111827;
          font-weight: 600;
          margin-bottom: 0.168px;
          font-size: 0.67rem;
        }

        .template-option p {
          margin: 0;
          font-size: 0.586rem;
          color: #6b7280;
          line-height: 1.4;
        }

        /* Custom Template Styles */
        .custom-template-button {
          border: 1.34px dashed #2e51c9;
          background: rgba(46, 81, 201, 0.05);
        }

        /* Utility Classes */
        .disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .flex-center {
          display: flex;
          alignItems: center;
          justifyContent: center;
        }

        .icon-sm {
          width: 0.67rem;
          height: 0.67rem;
        }
        .icon-md {
          width: 0.838rem;
          height: 0.838rem;
        }
        .icon-lg {
          width: 1.005rem;
          height: 1.005rem;
        }
        .icon-xl {
          width: 1.34rem;
          height: 1.34rem;
        }

        .w-45 {
          width: 45%;
        }
        .w-40 {
          width: 40%;
        }

        .space-y-8 > * + * {
          margin-top: 1.34rem;
        }
        .space-y-4 > * + * {
          margin-top: 0.67rem;
        }
      `}</style>

      <div className="main-container">
        <div className="content-wrapper">
          <div className="form-area">
            <Breadcrumb
              labels={["Templates", id ? "Update Template" : "Create Template"]}
              stepsToRemove={id ? 1 : 0}
            />
            <div className="main-heading">
              <span>{id ? "Update Template" : "Create Template"}</span>
              <div className="d-flex gap-2">
                <button
                  className="btn-base btn-purple fs-16"
                  onClick={handlePreview}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    opacity: 1,
                    cursor: "pointer",
                  }}
                >
                  <Eye className="icon-md" color="white" /> Preview Invoice
                </button>
                <button
                  className="btn-base btn-purple fs-16"
                  onClick={() => setIsTemplateSidebarOpen(true)}
                >
                  <Menu className="icon-md" color="white" />
                  Choose Template
                  <ChevronDown className="icon-md" color="white" />
                </button>
              </div>
            </div>

            <div className="form-container">
              <div className="form-content">
                <form>
                  {/* Top Section: Left (Template Info + Header Fields) + Right (Logo Upload) */}
                  <div className="top-section-grid">
                    {/* Left Side: Template Info + Header Fields */}
                    <div className="left-section">
                      {/* Basic Template Info */}
                      <div className="basic-info-section">
                        <div className="basic-info-field">
                          <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Template Name</label>
                          <NormalMyInput
                            type="text"
                            name="template_name"
                            value={formData.template_name}
                            customholder="Template Name"
                            customConainerStyles={{}}
                            onChange={handleInputChange}
                            width="100%"
                            required
                          />
                        </div>
                        <div className="basic-info-field">
                          <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Title</label>
                          <NormalMyInput
                            type="text"
                            name="header_title"
                            value={formData.header_title}
                            customholder="Title"
                            onChange={handleInputChange}
                            width="100%"
                          />
                        </div>
                        <div className="basic-info-field">
                          <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Subtitle</label>
                          <NormalMyInput
                            type="text"
                            name="header_subtitle"
                            value={formData.header_subtitle}
                            customholder="Subtitle"
                            onChange={handleInputChange}
                            width="100%"
                          />
                        </div>
                      </div>

                      {/* Header Fields Section */}
                      <div className="section-container header-fields-section">
                        <div className="section-content">
                          <div className="section-header">
                            <div className="section-title-wrapper">
                              <Heading className="section-title">
                                Header Fields
                              </Heading>
                            </div>
                            <button
                              type="button"
                              onClick={addDynamicField}
                              className="btn-base btn-primary btn-small"
                            >
                              <Plus className="icon-sm" color="white" />
                              Add Field
                            </button>
                          </div>
                          <hr
                            className="section-divider"
                            style={{ borderColor: "rgba(46, 81, 201, 0.3)" }}
                          />

                          <div className="header-fields-content">
                            <div className="header-field-item">
                              <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Invoice No</label>
                              <NormalMyInput
                                type="text"
                                name="invoice_no"
                                value={formData.header_fields.invoice_no}
                                customholder="Invoice No"
                                onChange={(e) =>
                                  handleObjectChange(e, "header_fields")
                                }
                                width="100%"
                              />
                            </div>

                            {dynamicFields.map((field) => (
                              <div key={field.id} className="header-field-item">
                                <div className="field-row">
                                  <div style={{width: '45%'}}>
                                    <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Field Name</label>
                                    <NormalMyInput
                                      type="text"
                                      value={field.key}
                                      customholder="Field Name"
                                      onChange={(e) =>
                                        updateDynamicField(
                                          field.id,
                                          "key",
                                          e.target.value
                                        )
                                      }
                                      width="100%"
                                      required
                                    />
                                  </div>
                                  <div style={{width: '45%'}}>
                                    <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Field Value</label>
                                    <NormalMyInput
                                      type="text"
                                      value={field.value}
                                      customholder="Field Value"
                                      onChange={(e) =>
                                        updateDynamicField(
                                          field.id,
                                          "value",
                                          e.target.value
                                        )
                                      }
                                      width="100%"
                                      required
                                    />
                                  </div>
                                  <div className="field-actions">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        removeDynamicField(field.id)
                                      }
                                      className="btn-base btn-danger"
                                      style={{ padding: "0.25rem" }}
                                    >
                                      <X className="icon-sm" color="#2e51c9" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Side: Company Logo Upload */}
                    <div className="right-section">
                      <div className="section-container">
                        <div className="section-content">
                          <div className="section-header">
                            <div className="section-title-wrapper">
                              <Heading className="section-title">
                                Company Logo
                              </Heading>
                            </div>
                          </div>
                          <hr
                            className="section-divider"
                            style={{ borderColor: "rgba(46, 81, 201, 0.3)" }}
                          />

                          <div className="logo-upload-area">
                            <input
                              type="file"
                              accept="image/*"
                              className="logo-input"
                              id="logo-upload"
                              onChange={handleLogoUpload}
                            />

                            {formData.company_logo ? (
                              <div className="logo-preview-container">
                                <img
                                  src={formData.company_logo}
                                  alt="Company Logo"
                                  className="logo-preview"
                                />
                                <div className="logo-actions">
                                  <label
                                    htmlFor="logo-upload"
                                    className="btn-base btn-primary btn-small mb-0"
                                  >
                                    Change Logo
                                  </label>
                                  <button
                                    type="button"
                                    onClick={removeLogo}
                                    className="btn-base btn-danger btn-small"
                                  >
                                    <X className="icon-sm" color="#2e51c9" />
                                    Remove
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <label
                                htmlFor="logo-upload"
                                className="logo-upload-label"
                              >
                                <div className="upload-placeholder">
                                  <Package className="upload-icon" />
                                  <span>Click to upload logo</span>
                                </div>
                              </label>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Billed By and Billed To Side by Side */}
                  <div className="two-column-grid">
                    {/* Billed By Section */}
                    <div className="section-container billed-by-section">
                      <div className="section-content">
                        <div className="section-header">
                          <div className="section-title-wrapper">
                            <Heading className="section-title">
                              Billed By
                            </Heading>
                          </div>
                          <button
                            type="button"
                            onClick={addBilledByDynamicField}
                            className="btn-base btn-green btn-small"
                          >
                            <Plus className="icon-sm" color="white" />
                            Add Field
                          </button>
                        </div>
                        <hr
                          className="section-divider"
                          style={{ borderColor: "rgba(46, 81, 201, 0.3)" }}
                        />

                        <div style={{ marginBottom: "1rem" }}>
                          <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Business Name</label>
                          <NormalMyInput
                            type="text"
                            name="business_name"
                            value={formData.billed_by.business_name}
                            customholder="Business Name"
                            onChange={(e) => handleObjectChange(e, "billed_by")}
                            width="100%"
                          />
                        </div>
                        {selectedTemplate === "domestic" && (
  <div style={{ marginBottom: "1rem" }}>
    <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>GST Number</label>
    <NormalMyInput
      type="text"
      name="gst_number"
      value={formData.billed_by.gst_number}
      customholder="GST Number"
      onChange={(e) => handleObjectChange(e, "billed_by")}
      width="100%"
    />
  </div>
)}


                        

                        {billedByDynamicFields.map((field) => (
                          <div key={field.id} className="field-row">
                            <div style={{width: '45%'}}>
                              <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Key</label>
                              <NormalMyInput
                                type="text"
                                value={field.key}
                                customholder="Enter Key"
                                onChange={(e) =>
                                  updateBilledByDynamicField(
                                    field.id,
                                    "key",
                                    e.target.value
                                  )
                                }
                                width="100%"
                                required
                              />
                            </div>
                            <div style={{width: '45%'}}>
                              <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Value</label>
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
                                width="100%"
                                required
                              />
                            </div>
                            <div className="field-row-actions">
                              <button
                                type="button"
                                onClick={() =>
                                  removeBilledByDynamicField(field.id)
                                }
                                className="btn-base btn-danger"
                              >
                                <X className="icon-sm" color="#2e51c9" />
                              </button>
                              {/* <button
                                type="button"
                                onClick={addBilledByDynamicField}
                                className="btn-base btn-green"
                              >
                                <Plus className="icon-sm" color="white" />
                              </button> */}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Billed To Section */}
                    <div className="section-container billed-to-section">
                      <div className="section-content">
                        <div className="section-header">
                          <div className="section-title-wrapper">
                            <Heading className="section-title">
                              Billed To
                            </Heading>
                          </div>
                          <button
                            type="button"
                            onClick={addBilledToDynamicField}
                            className="btn-base btn-purple btn-small"
                          >
                            <Plus className="icon-sm" color="white" />
                            Add Field
                          </button>
                        </div>
                        <hr
                          className="section-divider"
                          style={{ borderColor: "rgba(46, 81, 201, 0.3)" }}
                        />

                        <div style={{ marginBottom: "1rem" }}>
                          <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Client Name</label>
                          <NormalMyInput
                            type="text"
                            name="client_name"
                            value={formData.billed_to.client_name}
                            customholder="Enter Client Name"
                            onChange={(e) => handleObjectChange(e, "billed_to")}
                            width="100%"
                          />
                        </div>
                        <div style={{ marginBottom: "1rem" }}>
                          <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Place of Supply</label>
                          <NormalMyInput
                            type="text"
                            name="place_of_supply"
                            value={formData.billed_to.place_of_supply}
                            customholder="Place of Supply"
                            onChange={(e) => handleObjectChange(e, "billed_to")}
                            width="100%"
                          />
                        </div>
                        {selectedTemplate === "domestic" && (
  <div style={{ marginBottom: "1rem" }}>
    <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>GST Number</label>
    <NormalMyInput
      type="text"
      name="gst_number"
      value={formData.billed_to.gst_number}
      customholder="GST Number"
      onChange={(e) => handleObjectChange(e, "billed_to")}
      width="100%"
    />
  </div>
)}

                        
                        {billedToDynamicFields.map((field) => (
                          <div key={field.id} className="field-row">
                            <div style={{width: '45%'}}>
                              <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Key</label>
                              <NormalMyInput
                                type="text"
                                value={field.key}
                                customholder="Enter Key"
                                onChange={(e) =>
                                  updateBilledToDynamicField(
                                    field.id,
                                    "key",
                                    e.target.value
                                  )
                                }
                                width="100%"
                                required
                              />
                            </div>
                            <div style={{width: '45%'}}>
                              <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Value</label>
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
                                width="100%"
                                required
                              />
                            </div>
                            <div className="field-row-actions">
                              <button
                                type="button"
                                onClick={() =>
                                  removeBilledToDynamicField(field.id)
                                }
                                className="btn-base btn-danger"
                              >
                                <X className="icon-sm" color="#2e51c9" />
                              </button>
                              {/* <button
                                type="button"
                                onClick={addBilledToDynamicField}
                                className="btn-base btn-purple"
                              >
                                <Plus className="icon-sm" color="white" />
                              </button> */}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Shipping Toggle and Details */}
                  <div className="section-container" style={{ height: "auto" }}>
                    <label
                      className={`checkbox-label ${
                        !formData.is_shipped_true && "mb-0"
                      }`}
                    >
                      <div className="checkbox-wrapper">
                        <CheckboxWrapper
                          name="is_shipped_true"
                          type="checkbox"
                          checked={formData.is_shipped_true}
                          onChange={handleShippingToggle}
                          customConainerStyles={{}}
                        />
                      </div>
                      <div className="checkbox-content">
                        <span className="checkbox-text">
                          Enable Shipping Details
                        </span>
                      </div>
                    </label>

                    {formData.is_shipped_true && (
                      <div className="space-y-8">
                        {/* Shipped From and Shipped To Side by Side */}
                        <div className="two-column-grid">
                          {/* Shipped From */}
                          <div className="section-container shipped-from-section">
                            <div className="section-content">
                              <div className="section-header">
                                <div className="section-title-wrapper">
                                  <Heading className="section-title">
                                    Shipped From
                                  </Heading>
                                </div>
                                <button
                                  type="button"
                                  onClick={addShippedFromField}
                                  className="btn-base btn-orange btn-small"
                                >
                                  <Plus className="icon-sm" color="white" />
                                  Add Field
                                </button>
                              </div>
                              <hr
                                className="section-divider"
                                style={{
                                  borderColor: "rgba(46, 81, 201, 0.3)",
                                }}
                              />

                              {shippedFromFields.map((field) => (
                                <div key={field.id} className="field-row">
                                  <div style={{width: '45%'}}>
                                    <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Key</label>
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
                                      width="100%"
                                      required
                                    />
                                  </div>
                                  <div style={{width: '45%'}}>
                                    <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Value</label>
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
                                      width="100%"
                                      required
                                    />
                                  </div>
                                  <div className="field-row-actions">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        removeShippedFromField(field.id)
                                      }
                                      className="btn-base btn-danger"
                                    >
                                      <X className="icon-sm" color="#2e51c9" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={addShippedFromField}
                                      className="btn-base btn-orange"
                                    >
                                      <Plus className="icon-sm" color="white" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Shipped To */}
                          <div className="section-container shipped-to-section">
                            <div className="section-content">
                              <div className="section-header">
                                <div className="section-title-wrapper">
                                  <Heading className="section-title">
                                    Shipped To
                                  </Heading>
                                </div>
                                <button
                                  type="button"
                                  onClick={addShippedToField}
                                  className="btn-base btn-teal btn-small"
                                >
                                  <Plus className="icon-sm" color="white" />
                                  Add Field
                                </button>
                              </div>
                              <hr
                                className="section-divider"
                                style={{
                                  borderColor: "rgba(46, 81, 201, 0.3)",
                                }}
                              />

                              {shippedToFields.map((field) => (
                                <div key={field.id} className="field-row">
                                  <div style={{width: '45%'}}>
                                    <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Key</label>
                                    <NormalMyInput
                                      type="text"
                                      value={field.key}
                                      customholder="Enter Key"
                                      onChange={(e) =>
                                        updateShippedToField(
                                          field.id,
                                          "key",
                                          e.target.value
                                        )
                                      }
                                      width="100%"
                                      required
                                    />
                                  </div>
                                  <div style={{width: '45%'}}>
                                    <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Value</label>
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
                                      width="100%"
                                      required
                                    />
                                  </div>
                                  <div className="field-row-actions">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        removeShippedToField(field.id)
                                      }
                                      className="btn-base btn-danger"
                                    >
                                      <X className="icon-sm" color="#2e51c9" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={addShippedToField}
                                      className="btn-base btn-teal"
                                    >
                                      <Plus className="icon-sm" color="white" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Transport Details */}
                        <div className="section-container transport-section">
                          <div className="section-content">
                            <div className="section-header">
                              <div className="section-title-wrapper">
                                <Heading className="section-title">
                                  Transport Details
                                </Heading>
                              </div>
                              <button
                                type="button"
                                onClick={addTransportField}
                                className="btn-base btn-indigo"
                              >
                                <Plus className="icon-sm" color="white" />
                                Add Field
                              </button>
                            </div>
                            <hr
                              className="section-divider"
                              style={{ borderColor: "rgba(46, 81, 201, 0.3)" }}
                            />

                            <div className="one-column-grid">
                              {transportFields.map((field) => (
                                <div key={field.id} className="field-row">
                                  <div style={{width: '40%'}}>
                                    <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Key</label>
                                    <NormalMyInput
                                      type="text"
                                      value={field.key}
                                      customholder="Enter Key"
                                      onChange={(e) =>
                                        updateTransportField(
                                          field.id,
                                          "key",
                                          e.target.value
                                        )
                                      }
                                      width="100%"
                                      required
                                    />
                                  </div>
                                  <div style={{width: '40%'}}>
                                    <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Value</label>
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
                                      width="100%"
                                      required
                                    />
                                  </div>
                                  <div className="field-row-actions">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        removeTransportField(field.id)
                                      }
                                      className="btn-base btn-danger"
                                    >
                                      <X className="icon-sm" color="#2e51c9" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={addTransportField}
                                      className="btn-base btn-indigo"
                                    >
                                      <Plus className="icon-sm" color="white" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>

                            {transportFields.length === 0 && (
                              <div className="empty-table">
                                <Package className="empty-table-icon" />
                                <p>
                                  No transport details added yet. Click "Add
                                  Field" to start.
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  {/* Invoice Table Section */}
                  <div className="table-section">
                    <div className="section-content">
                      <div
                        className="section-title-wrapper"
                        style={{ marginBottom: "1.5rem" }}
                      >
                        <Heading
                          className="section-title"
                          style={{ fontSize: "1.5rem" }}
                        >
                          Invoice Table
                        </Heading>
                      </div>
                      <hr
                        className="section-divider"
                        style={{ borderColor: "#e5e7eb" }}
                      />

                      {/* Table Data Section */}
                      <div style={{ marginBottom: "2rem" }}>
                        <div className="section-header">
                          <h5
                            className="section-title"
                            style={{
                              fontSize: "1.125rem",
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                            }}
                          >
                            <FileText className="icon-md" />
                            Table Data
                          </h5>
                          <div style={{ display: "flex", gap: "0.75rem",alignItems:"end" }}>
                            <div>
                              <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Currency</label>
                              <MyDropdown
                                data={[
                                  { label: "Indian Rupee (₹)", value: "INR" },
                                  { label: "US Dollar ($)", value: "USD" },
                                  { label: "Euro (€)", value: "EUR" },
                                  { label: "British Pound (£)", value: "GBP" },
                                ]}
                                selectedValue={formData.currency}
                                name="currency"
                                width="200px"
                                onChange={handleCurrencyChange}
                                placeholder={"Currency"}
                              />
                            </div>
                            <button
                              type="button"
                              onClick={addTableRow}
                              className="btn-base btn-primary btn-small"
                            >
                              <Plus className="icon-sm" color="white" />
                              Add Row
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsModalopen(true)}
                              className="btn-base btn-purple btn-small"
                            >
                              <Settings className="icon-sm" color="white" />
                              Customize Columns
                            </button>
                          </div>
                        </div>
                        {/* Table Headers */}
                        <div className="table-header">
                          {tableColumns.map((column) => (
                            <div key={column.id} className="table-header-cell">
                              {column.abbreviation}
                            </div>
                          ))}
                          <div className="table-header-actions">Actions</div>
                        </div>

                        {/* Table Rows */}
                        {tableRows.map((row, index) => (
                          <div key={row.id} className="table-row">
                            {tableColumns.map((column) => (
                              <div key={column.id} className="table-cell">
                                <NormalMyInput
                                  type={
                                    column.type === "number" ||
                                    column.type === "currency"
                                      ? "number"
                                      : column.type === "date"
                                      ? "date"
                                      : column.type === "formula"
                                      ? column.formulaType || "text"
                                      : "text"
                                  }
                                  value={row[column.name] || ""}
                                  onChange={(e) =>
                                    updateTableRow(
                                      row.id,
                                      column.name,
                                      e.target.value
                                    )
                                  }
                                  customholder={`Enter ${column.abbreviation.toLowerCase()}`}
                                  step={
                                    column.type === "currency" ? "0.01" : "1"
                                  }
                                  readOnly={
                                    column.type === "formula" ||
                                    (column.readOnly &&
                                      ![
                                        "quantity",
                                        "rate",
                                        "description",
                                      ].includes(column.name)) ||
                                    ["amount"].includes(column.name)
                                  }
                                />
                              </div>
                            ))}
                            <div className="table-actions">
                              <button
                                type="button"
                                onClick={() => removeTableRow(row.id)}
                                className="btn-base btn-danger"
                              >
                                <X className="icon-sm" color="#2e51c9" />
                              </button>
                            </div>
                          </div>
                        ))}

                        {tableRows.length === 0 && (
                          <div className="empty-table">
                            <FileText className="empty-table-icon" />
                            <p className="empty-table-title">
                              No table rows added yet
                            </p>
                            <p>
                              Click "Add Row" to start adding data to your
                              invoice table
                            </p>
                          </div>
                        )}

                        {/* Buttons at right bottom of table */}
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: "0.75rem",
                            marginTop: "1rem",
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => setIsDiscountOpen(!isDiscountOpen)}
                            className={`btn-base ${
                              isDiscountOpen ? "btn-success" : "btn-primary"
                            } btn-small`}
                          >
                            <Plus className="icon-sm" color="white" />
                            {isDiscountOpen ? "Close Discount" : "Add Discount"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setIsAdditionalOpen(!isAdditionalOpen)
                            }
                            className={`btn-base ${
                              isAdditionalOpen ? "btn-success" : "btn-primary"
                            } btn-small`}
                          >
                            <Plus className="icon-sm" color="white" />
                            {isAdditionalOpen
                              ? "Close Additional Charges"
                              : "Add Additional Charges"}
                          </button>
                        </div>

                        {/* Discount and Additional Charges Sections */}
                        {(isDiscountOpen || isAdditionalOpen) && (
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns:
                                isDiscountOpen && isAdditionalOpen
                                  ? "1fr 1fr"
                                  : "1fr",
                              gap: "1.5rem",
                              marginTop: "1.5rem",
                            }}
                          >
                            {/* Discount Section */}
                            {isDiscountOpen && (
                              <div
                                className="section-container"
                                style={{
                                  borderRadius: "0.75rem",
                                  padding: "1.5rem",
                                  boxShadow:
                                    "0 10px 25px -5px rgba(16, 185, 129, 0.1)",
                                }}
                              >
                                <div className="section-content">
                                  <div
                                    className="section-header"
                                    style={{ marginBottom: "1.25rem" }}
                                  >
                                    <div className="section-title-wrapper">
                                      <div>
                                        <h3
                                          style={{
                                            fontSize: "1.125rem",
                                            fontWeight: "700",
                                            margin: "0",
                                            lineHeight: "1.4",
                                          }}
                                        >
                                          Discount Configuration
                                        </h3>
                                        <p
                                          style={{
                                            fontSize: "0.875rem",
                                            margin: "0.25rem 0 0 0",
                                          }}
                                        >
                                          Apply discount to subtotal
                                        </p>
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setIsDiscountOpen(false)}
                                      className="btn-base btn-danger btn-small"
                                    >
                                      <X className="icon-sm" color="#2e52c9" />
                                    </button>
                                  </div>

                                  <div
                                    style={{
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: "1rem",
                                    }}
                                  >
                                    <div>
                                      <label
                                        style={{
                                          display: "block",
                                          fontSize: "0.875rem",
                                          fontWeight: "600",
                                          marginBottom: "0.5rem",
                                        }}
                                      >
                                        Discount Type
                                      </label>
                                      <select
                                        value={discount.type}
                                        onChange={handleDiscountTypeChange}
                                        style={{
                                          width: "100%",
                                          padding: "0.75rem",
                                          borderRadius: "0.5rem",
                                          backgroundColor: "white",
                                          border: "1.34px solid #e5e7eb",
                                          fontSize: "0.875rem",
                                          fontWeight: "500",
                                        }}
                                      >
                                        <option value="percentage">
                                          Percentage (%)
                                        </option>
                                        <option value="fixed">
                                          Fixed Amount
                                        </option>
                                      </select>
                                    </div>

                                    <div>
                                      <label
                                        style={{
                                          display: "block",
                                          fontSize: "0.875rem",
                                          fontWeight: "600",
                                          marginBottom: "0.5rem",
                                        }}
                                      >
                                        {discount.type === "percentage"
                                          ? "Discount Rate (%)"
                                          : "Discount Amount"}
                                      </label>
                                      <NormalMyInput
                                        type="number"
                                        value={discount.value}
                                        customholder={
                                          discount.type === "percentage"
                                            ? "e.g., 10"
                                            : "e.g., 100"
                                        }
                                        onChange={handleDiscountValueChange}
                                        width="100%"
                                        step={
                                          discount.type === "percentage"
                                            ? "0.1"
                                            : "0.01"
                                        }
                                      />
                                    </div>

                                    {/* Preview
                                    {Number(discount.value) > 0 && (
                                      <div style={{
                                        padding: '0.75rem',
                                        borderRadius: '0.5rem',
                                      }}>
                                        <p style={{ 
                                          margin: '0',
                                          fontSize: '0.875rem',
                                          fontWeight: '600'
                                        }}>
                                          Preview: {discount.type === 'percentage' ? `${discount.value}%` : `₹${discount.value}`} discount will be applied
                                        </p>
                                      </div>
                                    )} */}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Additional Charges Section */}
                            {isAdditionalOpen && (
                              <div
                                className="section-container"
                                style={{
                                  borderRadius: "0.75rem",
                                  padding: "1.5rem",
                                  boxShadow:
                                    "0 10px 25px -5px rgba(59, 130, 246, 0.1)",
                                }}
                              >
                                <div className="section-content">
                                  <div
                                    className="section-header"
                                    style={{ marginBottom: "1.25rem" }}
                                  >
                                    <div className="section-title-wrapper">
                                      <div>
                                        <h3
                                          style={{
                                            fontSize: "1.125rem",
                                            fontWeight: "700",
                                            margin: "0",
                                            lineHeight: "1.4",
                                          }}
                                        >
                                          Additional Charges
                                        </h3>
                                        <p
                                          style={{
                                            fontSize: "0.875rem",
                                            margin: "0.25rem 0 0 0",
                                          }}
                                        >
                                          Add extra charges to subtotal
                                        </p>
                                      </div>
                                    </div>
                                    <div
                                      style={{ display: "flex", gap: "0.5rem" }}
                                    >
                                      <button
                                        type="button"
                                        onClick={addAdditionalCharge}
                                        className="btn-base btn-primary btn-small"
                                        style={{ lineHeight: "normal" }}
                                      >
                                        <Plus
                                          className="icon-sm"
                                          color="white"
                                        />
                                        Add
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setIsAdditionalOpen(false)
                                        }
                                        className="btn-base btn-danger btn-small"
                                      >
                                        <X
                                          className="icon-sm"
                                          color="#2e52c9"
                                        />
                                      </button>
                                    </div>
                                  </div>

                                  <div
                                    style={{
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: "1rem",
                                    }}
                                  >
                                    {additionalCharges.length === 0 ? (
                                      <div
                                        style={{
                                          padding: "2rem",
                                          textAlign: "center",
                                          backgroundColor: "#f8fafc",
                                          borderRadius: "0.75rem",
                                          border: "2px dashed #cbd5e1",
                                        }}
                                      >
                                        <Package
                                          style={{
                                            width: "3rem",
                                            height: "3rem",
                                            margin: "0 auto 1rem",
                                            color: "#64748b",
                                          }}
                                        />
                                        <p
                                          style={{
                                            margin: "0",
                                            fontSize: "0.875rem",
                                            color: "#64748b",
                                            fontWeight: "500",
                                          }}
                                        >
                                          No additional charges added yet
                                        </p>
                                        <p
                                          style={{
                                            margin: "0.5rem 0 0 0",
                                            fontSize: "0.75rem",
                                            color: "#94a3b8",
                                          }}
                                        >
                                          Click "Add" to create your first
                                          charge
                                        </p>
                                      </div>
                                    ) : (
                                      additionalCharges.map((charge) => (
                                        <div
                                          key={charge.id}
                                          style={{
                                            padding: "1rem",
                                            backgroundColor: "white",
                                            borderRadius: "0.5rem",
                                            border: "1px solid #e2e8f0",
                                            boxShadow:
                                              "0 1px 3px rgba(0,0,0,0.1)",
                                          }}
                                        >
                                          <div
                                            style={{
                                              display: "grid",
                                              gridTemplateColumns:
                                                "1fr 1fr 1fr 1fr auto",
                                              gap: "0.75rem",
                                              alignItems: "end",
                                            }}
                                          >
                                            <div>
                                              <label
                                                style={{
                                                  display: "block",
                                                  fontSize: "0.75rem",
                                                  fontWeight: "600",
                                                  marginBottom: "0.25rem",
                                                }}
                                              >
                                                Charge Name
                                              </label>
                                              <NormalMyInput
                                                type="text"
                                                value={charge.name}
                                                customholder="e.g., Shipping, Tax"
                                                onChange={(e) =>
                                                  updateAdditionalCharge(
                                                    charge.id,
                                                    "name",
                                                    e.target.value
                                                  )
                                                }
                                                width="100%"
                                              />
                                            </div>

                                            <div>
                                              <label
                                                style={{
                                                  display: "block",
                                                  fontSize: "0.75rem",
                                                  fontWeight: "600",
                                                  marginBottom: "0.25rem",
                                                }}
                                              >
                                                Type
                                              </label>
                                              <select
                                                value={charge.type}
                                                onChange={(e) =>
                                                  updateAdditionalCharge(
                                                    charge.id,
                                                    "type",
                                                    e.target.value
                                                  )
                                                }
                                                style={{
                                                  width: "100%",
                                                  padding: "0.5rem",
                                                  border: "1px solid #e2e8f0",
                                                  borderRadius: "0.375rem",
                                                  fontSize: "0.875rem",
                                                }}
                                              >
                                                <option value="number">
                                                  Fixed Amount
                                                </option>
                                                <option value="percentage">
                                                  Percentage
                                                </option>
                                              </select>
                                            </div>

                                            <div>
                                              <label
                                                style={{
                                                  display: "block",
                                                  fontSize: "0.75rem",
                                                  fontWeight: "600",
                                                  marginBottom: "0.25rem",
                                                }}
                                              >
                                                Value
                                              </label>
                                              <NormalMyInput
                                                type="number"
                                                value={charge.value}
                                                customholder={
                                                  charge.type === "percentage"
                                                    ? "%"
                                                    : "Amount"
                                                }
                                                onChange={(e) =>
                                                  updateAdditionalCharge(
                                                    charge.id,
                                                    "value",
                                                    e.target.value
                                                  )
                                                }
                                                width="100%"
                                                step={
                                                  charge.type === "percentage"
                                                    ? "0.1"
                                                    : "0.01"
                                                }
                                              />
                                            </div>

                                            <button
                                              type="button"
                                              onClick={() =>
                                                removeAdditionalCharge(
                                                  charge.id
                                                )
                                              }
                                              className="btn-base btn-danger btn-small"
                                              style={{ alignSelf: "end" }}
                                            >
                                              <X
                                                className="icon-sm"
                                                color="#2e52c9"
                                              />
                                            </button>
                                          </div>
                                        </div>
                                      ))
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bank and Signature Sections Side by Side */}
                  <div className="two-column-grid">
                    {/* Bank Details Section */}
                    <div className="section-container">
                      <div className="section-content">
                        <div className="section-header">
                          <div className="section-title-wrapper">
                            <Heading className="section-title">
                              Bank Details
                            </Heading>
                          </div>
                          <button
                            type="button"
                            onClick={addBankDynamicField}
                            className="btn-base btn-primary btn-small"
                          >
                            <Plus className="icon-sm" color="white" />
                            Add Field
                          </button>
                        </div>
                        <hr
                          className="section-divider"
                          style={{ borderColor: "rgba(46, 81, 201, 0.3)" }}
                        />

                        {/* Predefined Bank Fields */}
                        <div className="two-column-grid" style={{ marginBottom: "1.5rem" }}>
  <div>
    <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Bank Name</label>
    <NormalMyInput
      type="text"
      name="bank_name"
      value={bankDetails.bank_name}
      customholder="Bank Name"
      onChange={handleBankDetailsChange}
      width="100%"
    />
  </div>
  <div>
    <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Account Number</label>
    <NormalMyInput
      type="text"
      name="bank_number"
      value={bankDetails.bank_number}
      customholder="Account Number"
      onChange={handleBankDetailsChange}
      width="100%"
    />
  </div>
  <div>
    <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Bank Branch</label>
    <NormalMyInput
      type="text"
      name="bank_branch"
      value={bankDetails.bank_branch}
      customholder="Bank Branch"
      onChange={handleBankDetailsChange}
      width="100%"
    />
  </div>
  <div>
    <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>SWIFT/BIC Code</label>
    <NormalMyInput
      type="text"
      name="bank_swift"
      value={bankDetails.bank_swift}
      customholder="SWIFT/BIC Code"
      onChange={handleBankDetailsChange}
      width="100%"
    />
  </div>
  <div>
    <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>IFSC Code</label>
    <NormalMyInput
      type="text"
      name="bank_ifsc"
      value={bankDetails.bank_ifsc}
      customholder="IFSC Code"
      onChange={handleBankDetailsChange}
      width="100%"
    />
  </div>
</div>

                        {/* QR Code Upload */}
                        <div
                          className="logo-upload-area"
                          style={{ marginBottom: "1rem" }}
                        >
                          <input
                            type="file"
                            accept="image/*"
                            className="logo-input"
                            id="qr-upload"
                            onChange={handleQRUpload}
                          />

                          {bankDetails.qr_code ? (
                            <div className="logo-preview-container">
                              <img
                                src={bankDetails.qr_code}
                                alt="QR Code"
                                className="logo-preview"
                              />
                              <div className="logo-actions">
                                <label
                                  htmlFor="qr-upload"
                                  className="btn-base btn-primary btn-small mb-0"
                                >
                                  Change QR
                                </label>
                                <button
                                  type="button"
                                  onClick={removeQR}
                                  className="btn-base btn-danger btn-small"
                                >
                                  <X className="icon-sm" color="#2e51c9" />
                                  Remove
                                </button>
                              </div>
                            </div>
                          ) : (
                            <label
                              htmlFor="qr-upload"
                              className="logo-upload-label"
                            >
                              <div className="upload-placeholder">
                                <Package className="upload-icon" />
                                <span>Click to upload QR code</span>
                              </div>
                            </label>
                          )}
                        </div>
                        <div style={{ marginBottom: "1rem" }}>
                          <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>QR Code Note</label>
                          <NormalMyInput
                            type="text"
                            value={qrNote}
                            onChange={(e) => setQrNote(e.target.value)}
                            customholder="Enter note for QR code"
                            width="100%"
                          />
                        </div>

                        {/* Dynamic Bank Fields */}
                        {bankDynamicFields.map((field) => (
                          <div key={field.id} className="field-row">
                            <div style={{width: '45%'}}>
                              <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Field Name</label>
                              <NormalMyInput
                                type="text"
                                value={field.key}
                                customholder="Field Name (e.g., IFSC Code, Branch)"
                                onChange={(e) =>
                                  updateBankDynamicField(
                                    field.id,
                                    "key",
                                    e.target.value
                                  )
                                }
                                width="100%"
                                required
                              />
                            </div>
                            <div style={{width: '45%'}}>
                              <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Field Value</label>
                              <NormalMyInput
                                type="text"
                                value={field.value}
                                customholder="Field Value"
                                onChange={(e) =>
                                  updateBankDynamicField(
                                    field.id,
                                    "value",
                                    e.target.value
                                  )
                                }
                                width="100%"
                                required
                              />
                            </div>
                            <div className="field-actions">
                              <button
                                type="button"
                                onClick={() => removeBankDynamicField(field.id)}
                                className="btn-base btn-danger"
                                style={{ padding: "0.25rem" }}
                              >
                                <X className="icon-sm" color="#2e51c9" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Signature Section */}
                    <div className="section-container">
                      <div className="section-content">
                        <div className="section-header">
                          <div className="section-title-wrapper">
                            <Heading className="section-title">
                              Authorized Signature
                            </Heading>
                          </div>
                          <button
                            type="button"
                            onClick={addSignatureDynamicField}
                            className="btn-base btn-primary btn-small"
                          >
                            <Plus className="icon-sm" color="white" />
                            Add Field
                          </button>
                        </div>
                        <hr
                          className="section-divider"
                          style={{ borderColor: "rgba(46, 81, 201, 0.3)" }}
                        />

                        {/* Signature Image Upload */}
                        <div
                          className="logo-upload-area"
                          style={{ marginBottom: "1rem" }}
                        >
                          <input
                            type="file"
                            accept="image/*"
                            className="logo-input"
                            id="signature-upload"
                            onChange={handleSignatureUpload}
                          />

                          {signatureData.signature_image ? (
                            <div className="logo-preview-container">
                              <img
                                src={signatureData.signature_image}
                                alt="Signature"
                                className="logo-preview"
                              />
                              <div className="logo-actions">
                                <label
                                  htmlFor="signature-upload"
                                  className="btn-base btn-primary btn-small mb-0"
                                >
                                  Change Signature
                                </label>
                                <button
                                  type="button"
                                  onClick={removeSignatureImage}
                                  className="btn-base btn-danger btn-small"
                                >
                                  <X className="icon-sm" color="#2e51c9" />
                                  Remove
                                </button>
                              </div>
                            </div>
                          ) : (
                            <label
                              htmlFor="signature-upload"
                              className="logo-upload-label"
                            >
                              <div className="upload-placeholder">
                                <Package className="upload-icon" />
                                <span>Click to upload signature</span>
                              </div>
                            </label>
                          )}
                        </div>

                        {/* Signer Name */}
                        <div style={{ marginBottom: "1rem" }}>
                          <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Signatory Name</label>
                          <NormalMyInput
                            type="text"
                            value={signatureData.signer_name}
                            customholder="Signatory Name"
                            onChange={handleSignatureNameChange}
                            width="100%"
                          />
                        </div>

                        {/* Dynamic Signature Fields */}
                        {signatureData.dynamic_fields.map((field) => (
                          <div key={field.id} className="field-row">
                            <div style={{width: '45%'}}>
                              <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Field Name</label>
                              <NormalMyInput
                                type="text"
                                value={field.key}
                                customholder="Field Name"
                                onChange={(e) =>
                                  updateSignatureDynamicField(
                                    field.id,
                                    "key",
                                    e.target.value
                                  )
                                }
                                width="100%"
                                required
                              />
                            </div>
                            <div style={{width: '45%'}}>
                              <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Field Value</label>
                              <NormalMyInput
                                type="text"
                                value={field.value}
                                customholder="Field Value"
                                onChange={(e) =>
                                  updateSignatureDynamicField(
                                    field.id,
                                    "value",
                                    e.target.value
                                  )
                                }
                                width="100%"
                                required
                              />
                            </div>
                            <div className="field-actions">
                              <button
                                type="button"
                                onClick={() =>
                                  removeSignatureDynamicField(field.id)
                                }
                                className="btn-base btn-danger"
                                style={{ padding: "0.25rem" }}
                              >
                                <X className="icon-sm" color="#2e51c9" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Terms and Conditions */}
                  <div
                    className="terms-section"
                    style={{ marginBottom: "2rem" }}
                  >
                    <div className="section-content">
                      <div className="terms-header">
                        <Heading className="section-title">
                          Terms and Conditions
                        </Heading>
                      </div>

                      <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Terms and Conditions</label>
                      <textarea
                        name="terms_conditions"
                        value={formData.terms_conditions || ""}
                        onChange={handleInputChange}
                        placeholder="Enter terms and conditions (e.g., Payment due within 15 days)"
                        className="terms-textarea"
                      />
                    </div>
                  </div>
                  <div
                    className="terms-section"
                    style={{ marginBottom: "2rem" }}
                  >
                    <div className="section-content">
                      <div className="terms-header">
                        <Heading className="section-title">
                          Additional Notes
                        </Heading>
                      </div>

                      <label style={{display: 'block', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem'}}>Additional Notes</label>
                      <textarea
                        name="notes"
                        value={notes}
                        onChange={handleNotesChange}
                        placeholder="Enter any additional notes or special instructions..."
                        className="terms-textarea"
                        style={{ minHeight: "5rem" }}
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="submit-section">
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={loading}
                      className={`btn-base btn-success btn-large ${
                        loading ? "disabled" : ""
                      }`}
                    >
                      <FileText className="icon-lg" color="white" />
                      {loading
                        ? "Processing..."
                        : id
                        ? "Update Template"
                        : "Create Template"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Preview Modal */}
      {isPreviewOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 100,
            overflow: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: "white",
              padding: "20px",
              borderRadius: "8px",
              maxWidth: "800px",
              width: "90%",
              position: "relative",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <button
              onClick={() => setIsPreviewOpen(false)}
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: "20px",
              }}
            >
              ×
            </button>
            <InvoicePreview />
          </div>
        </div>
      )}

      {/* Enhanced Customize Columns Modal */}
      <Modal
        isActive={isModalOpen}
        width={"1000px"}
        onClose={cancelColumnChanges}
      >
        <div className="modal-content">
          <div className="modal-header">
            <h3 className="modal-title">Customize Table Columns</h3>
            <button
              type="button"
              onClick={addTempTableColumn}
              className="btn-base btn-primary"
            >
              <Plus className="icon-sm" color="white" />
              Add Column
            </button>
          </div>

          <div className="modal-tip">
            <p>
              💡 <strong>Tip:</strong> Drag and drop rows to reorder columns.
              Changes are temporary until you click "Save Changes".
            </p>
          </div>

          {/* Draggable Column List */}
          <div className="column-list">
            {tempTableColumns.map((column, index) => (
              <div
                key={column.id}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                className={`column-item ${
                  draggedIndex === index ? "dragging" : ""
                }`}
              >
                {/* Drag Handle */}
                <div className="drag-handle">
                  <div className="drag-handle-icon">⋮⋮</div>
                  <div className="drag-handle-order">#{column.order}</div>
                </div>

                {/* Column Abbreviation */}
                <div className="column-field">
                  <label>Display Name</label>
                  <NormalMyInput
                    type="text"
                    value={column.abbreviation}
                    onChange={(e) =>
                      updateTempTableColumn(
                        column.id,
                        "abbreviation",
                        e.target.value
                      )
                    }
                    customholder="e.g., Item, Qty, Rate"
                  />
                </div>

                {/* Column Name */}
                <div className="column-field">
                  <label>Column Name</label>
                  <NormalMyInput
                    type="text"
                    value={column.name}
                    onChange={(e) =>
                      updateTempTableColumn(column.id, "name", e.target.value)
                    }
                    readOnly={
                      column.name === "quantity" || column.name === "rate"
                    }
                    customholder="e.g., item, quantity, rate"
                  />
                </div>

                {/* Column Type */}
                <div className="column-field">
                  <label>Type</label>
                  {column.name === "quantity" ||
                  column.name === "rate" ||
                  column.name === "amount" ? (
                    <select
                      value={column.type}
                      onChange={(e) =>
                        updateTempTableColumn(column.id, "type", e.target.value)
                      }
                    >
                      <option value="number">Number</option>
                      <option value="currency">Currency</option>
                    </select>
                  ) : (
                    <select
                      value={column.type}
                      onChange={(e) =>
                        updateTempTableColumn(column.id, "type", e.target.value)
                      }
                    >
                      <option value="text">Text</option>
                      <option value="number">Number</option>
                      <option value="currency">Currency</option>
                      <option value="date">Date</option>
                      <option value="formula">Formula</option>
                    </select>
                  )}
                </div>

                {/* Formula Fields (if type is formula) */}
                {column.type === "formula" && (
                  // <div className="formula-fields">
                  <>
                    <div className="column-field-double d-flex flex-column">
                      <label
                        style={{
                          marginBottom: "0.035rem",
                          fontSize: "0.596rem",
                        }}
                      >
                        Formula
                      </label>
                      <NormalMyInput
                        type="text"
                        value={column.formula || ""}
                        onChange={(e) =>
                          updateTempTableColumn(
                            column.id,
                            "formula",
                            e.target.value,
                            false
                          )
                        }
                        onBlur={(e) =>
                          updateTempTableColumn(
                            column.id,
                            "formula",
                            e.target.value,
                            true
                          )
                        }
                        customholder="e.g., quantity * rate + 10"
                        readOnly={column.name === "amount"}
                      />
                    </div>
                    <div className="column-field">
                      <label>Formula Type</label>
                      <select
                        value={column.formulaType || "number"}
                        onChange={(e) =>
                          updateTempTableColumn(
                            column.id,
                            "formulaType",
                            e.target.value
                          )
                        }
                      >
                        <option value="number">Number</option>
                        <option value="currency">Currency</option>
                      </select>
                    </div>
                  </>
                  // </div>
                )}

                {/* Action Button */}
                {!column.readOnly && (
                  <div>
                    <button
                      type="button"
                      onClick={() => removeTempTableColumn(column.id)}
                      className="btn-base btn-danger"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Modal Footer */}
          <div className="modal-footer">
            <button
              type="button"
              onClick={cancelColumnChanges}
              className="btn-base btn-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveTableColumns}
              className="btn-base btn-primary"
            >
              Save Changes
            </button>
          </div>
        </div>
      </Modal>
      {/* Template Sidebar */}
      <TemplateSidebar />
    </>
  );
};

export default InvoiceCreationForm; 