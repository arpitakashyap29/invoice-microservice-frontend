import React, { useState, useEffect, useCallback, memo } from 'react';
import { toast } from 'react-hot-toast';
import { postData, getData, deleteData, patchData } from '../../../../services/apiService';

const InvoiceForm = () => {
  const [formData, setFormData] = useState({
    template_name: '',  // New field for invoice name
    header_title: '',
    header_subtitle: ''
  });

  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [modalStateDelete, setModalStateDelete] = useState({
    modalId: "",
    modalTitle: "",
    isModalOpen: false,
  });

  // Menu options for dropdown
  const menu = [
    {
      key: "edit",
      label: "Edit",
      onClick: () => {
        handleEdit(selectedRow);
        setAnchorEl(null);
      },
    },
    {
      key: "delete", 
      label: "Delete",
      onClick: () => {
        setModalStateDelete({
          isModalOpen: true,
          modalTitle: selectedRow.template_name,
          modalId: selectedRow._id,
        });
        setAnchorEl(null);
      },
    }
  ];

  // Fetch templates on component mount
  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const result = await getData({
        endpoint: '/template',
      });
      
      if (result && result.data) {
        setTemplates(result.data || []);
      } else {
        toast.error('Failed to load templates');
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
      toast.error('Failed to load templates');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEdit = (template) => {
    setFormData({
      template_name: template.template_name,
      header_title: template.header_title,
      header_subtitle: template.header_subtitle
    });
    setIsEditMode(true);
    setEditingId(template._id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setFormData({
      template_name: '',
      header_title: '',
      header_subtitle: ''
    });
    setIsEditMode(false);
    setEditingId(null);
  };

  const handleStatusMenu = (event, row) => {
    setAnchorEl(event.currentTarget);
    setSelectedRow(row);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleCloseDelete = () => {
    setModalStateDelete({
      isModalOpen: false,
      modalId: "",
      modalTitle: "",
    });
  };

  const handleDelete = async () => {
    try {
      const result = await deleteData({
        endpoint: `/template/delete?id=${modalStateDelete.modalId}`,
      });
      
      if (result && result.data) {
        toast.success('Template deleted successfully!');
        fetchTemplates();
        handleCloseDelete();
      } else {
        toast.error('Failed to delete template');
      }
    } catch (error) {
      console.error('Error deleting template:', error);
      toast.error('Failed to delete template');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.template_name.trim()) {
      toast.error('Template Name is required');
      return;
    }
    
    if (!formData.header_title.trim()) {
      toast.error('Header Title is required');
      return;
    }
    
    if (!formData.header_subtitle.trim()) {
      toast.error('Header Subtitle is required');
      return;
    }

    setLoading(true);

    try {
      if (isEditMode) {
        const result = await patchData({
          endpoint: `/template/update?id=${editingId}`,
          data: formData,
        });
        
        if (result) {
          toast.success('Template updated successfully!');
        } else {
          toast.error('Failed to update template');
        }
      } else {
        const result = await postData({
          endpoint: '/template/create',
          data: formData,
        });

        if (result && result.data) {
          toast.success('Template created successfully!');
        } else {
          toast.error('Failed to create template');
        }
      }

      setFormData({
        template_name: '',
        header_title: '',
        header_subtitle: ''
      });
      setIsEditMode(false);
      setEditingId(null);
      fetchTemplates();
      
    } catch (error) {
      console.error('Error with template:', error);
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const CustomNoRowsOverlay = memo(() => {
    return loading ? (
      <div className="w-100 d-flex align-items-center justify-content-center" style={{ height: "70vh" }}>
        <span
          className="spinner-border spinner-border-lr ms-2"
          style={{ color: "#3b424a", width: "50px", height: "50px" }}
          role="status"
          aria-hidden="true"
        ></span>
      </div>
    ) : (
      <div className="w-100 d-flex align-items-center justify-content-center" style={{ height: "200px" }}>
        <div className="text-center">
          <h5>No Templates Found</h5>
          <p>Create your first template to get started</p>
        </div>
      </div>
    );
  });

  return (
    <div className="invoice-form-container">
      {/* Header Section */}
      <div className="headingSearchWrap" style={{ marginBottom: '30px' }}>
        <div>
          <h2 className="HeadingStyle">Template Management</h2>
        </div>
      </div>

      {/* Form Section */}
      <div className="form-section" style={{ 
        backgroundColor: '#f8f9fa', 
        padding: '20px', 
        borderRadius: '8px', 
        marginBottom: '30px' 
      }}>
        <h3>{isEditMode ? 'Edit Template' : 'Create New Template'}</h3>
        
        <form onSubmit={handleSubmit} className="invoice-form">
          <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="template_name">Template Name (Invoice Name) *</label>
              <input
                type="text"
                id="template_name"
                name="template_name"
                value={formData.template_name}
                onChange={handleInputChange}
                placeholder="e.g., Monthly Invoice, Service Invoice"
                required
                className="form-control"
                style={{
                  padding: '8px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  width: '100%'
                }}
              />
            </div>

            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="header_title">Header Title *</label>
              <input
                type="text"
                id="header_title"
                name="header_title"
                value={formData.header_title}
                onChange={handleInputChange}
                placeholder="e.g., INVOICE, BILL"
                required
                className="form-control"
                style={{
                  padding: '8px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  width: '100%'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="header_subtitle">Header Subtitle *</label>
              <input
                type="text"
                id="header_subtitle"
                name="header_subtitle"
                value={formData.header_subtitle}
                onChange={handleInputChange}
                placeholder="e.g., Monthly Report, Service Description"
                required
                className="form-control"
                style={{
                  padding: '8px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  width: '100%'
                }}
              />
            </div>
          </div>

          <div className="form-group" style={{ display: 'flex', gap: '10px' }}>
            <button 
              type="submit" 
              className="submit-btn"
              disabled={loading}
              style={{
                padding: '10px 20px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? (isEditMode ? 'Updating...' : 'Creating...') : (isEditMode ? 'Update Template' : 'Create Template')}
            </button>
            
            {isEditMode && (
              <button 
                type="button" 
                className="cancel-btn"
                onClick={handleCancelEdit}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Templates Table */}
      <div className="templates-table-section">
        <h3 style={{ marginBottom: '20px' }}>Templates List</h3>
        
        {loading ? (
          <CustomNoRowsOverlay />
        ) : templates.length === 0 ? (
          <CustomNoRowsOverlay />
        ) : (
          <div className="table-container" style={{ 
            border: '1px solid #ddd', 
            borderRadius: '8px', 
            overflow: 'hidden' 
          }}>
            <table style={{ 
              width: '100%', 
              borderCollapse: 'collapse',
              backgroundColor: 'white'
            }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f9fa' }}>
                  <th style={{ 
                    padding: '15px', 
                    textAlign: 'left', 
                    borderBottom: '2px solid #dee2e6',
                    fontWeight: '600'
                  }}>
                    Template Name
                  </th>
                  <th style={{ 
                    padding: '15px', 
                    textAlign: 'left', 
                    borderBottom: '2px solid #dee2e6',
                    fontWeight: '600'
                  }}>
                    Title
                  </th>
                  <th style={{ 
                    padding: '15px', 
                    textAlign: 'left', 
                    borderBottom: '2px solid #dee2e6',
                    fontWeight: '600'
                  }}>
                    Subtitle
                  </th>
                  <th style={{ 
                    padding: '15px', 
                    textAlign: 'center', 
                    borderBottom: '2px solid #dee2e6',
                    fontWeight: '600'
                  }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {templates.map((template, index) => (
                  <tr key={template._id} style={{ 
                    borderBottom: '1px solid #dee2e6',
                    backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8f9fa'
                  }}>
                    <td style={{ padding: '15px' }}>
                      <strong>{template.template_name}</strong>
                    </td>
                    <td style={{ padding: '15px' }}>
                      {template.header_title}
                    </td>
                    <td style={{ padding: '15px' }}>
                      {template.header_subtitle}
                    </td>
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      <div className="action-dropdown" style={{ position: 'relative' }}>
                        <button
                          onClick={(event) => handleStatusMenu(event, template)}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '5px',
                            borderRadius: '4px'
                          }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = '#f0f0f0'}
                          onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                        >
                          ⋮
                        </button>
                        
                        {anchorEl && selectedRow === template && (
                          <div 
                            className="dropdown-menu"
                            style={{
                              position: 'absolute',
                              top: '100%',
                              right: 0,
                              backgroundColor: 'white',
                              border: '1px solid #ddd',
                              borderRadius: '4px',
                              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                              zIndex: 1000,
                              minWidth: '120px'
                            }}
                          >
                            {menu.map((item) => (
                              <button
                                key={item.key}
                                onClick={item.onClick}
                                style={{
                                  width: '100%',
                                  padding: '10px 15px',
                                  border: 'none',
                                  backgroundColor: 'transparent',
                                  textAlign: 'left',
                                  cursor: 'pointer',
                                  color: item.key === 'delete' ? '#dc3545' : '#333'
                                }}
                                onMouseEnter={(e) => e.target.style.backgroundColor = '#f0f0f0'}
                                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {modalStateDelete.isModalOpen && (
        <div 
          className="modal-overlay"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
          onClick={handleCloseDelete}
        >
          <div 
            className="modal-content"
            style={{
              backgroundColor: 'white',
              padding: '30px',
              borderRadius: '8px',
              maxWidth: '400px',
              width: '90%'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h4 style={{ marginBottom: '15px', color: '#dc3545' }}>Delete Template</h4>
            <p style={{ marginBottom: '25px' }}>
              Are you sure you want to delete "{modalStateDelete.modalTitle}"? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                onClick={handleCloseDelete}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Click outside to close dropdown */}
      {anchorEl && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999
          }}
          onClick={handleClose}
        />
      )}
    </div>
  );
};

export default InvoiceForm;