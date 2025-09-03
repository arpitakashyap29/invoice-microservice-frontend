// /* eslint-disable react/display-name */
// import React, { useEffect, useRef, useState } from "react";
// import toast from "react-hot-toast";
// import ReactCrop from "react-image-crop";
// import "react-image-crop/dist/ReactCrop.css";
// import DeleteRed from "../../icons/Delete";
// import EditBlue from "../../icons/EditBlue";
// import Upload from "../../icons/Upload";
// import defaultuploadimage from "../../../assets/images/authImage.png";
// import { errorStyles } from "../../../assets/styles/components/toast";
// import CustomButton from "../../atoms/CustomButton";
// import Modal from "../../atoms/modals/Modal";
// import Company from "../../../assets/images/NoContent.png";
// import "./style.scss";
// import Delete from "../../icons/Delete";
// import Info from "../../icons/Info";
// // import ImagePreviewModal from "../ui/modals/ImagePreviewModal";
// const getCroppedImg = (image, crop, fileName) => {
//   const canvas = document.createElement("canvas");
//   const scaleX = image.naturalWidth / image.width;
//   const scaleY = image.naturalHeight / image.height;
//   canvas.width = crop.width;
//   canvas.height = crop.height;
//   const ctx = canvas.getContext("2d");

//   ctx.drawImage(
//     image,
//     crop.x * scaleX,
//     crop.y * scaleY,
//     crop.width * scaleX,
//     crop.height * scaleY,
//     0,
//     0,
//     crop.width,
//     crop.height
//   );

//   return new Promise((resolve, reject) => {
//     canvas.toBlob((blob) => {
//       if (!blob) {
//         reject(new Error("Canvas is empty"));
//         return;
//       }

//       const file = new File([blob], fileName, { type: "image/jpeg" });
//       blob.name = fileName;
//       window.URL.revokeObjectURL(image.src);
//       const croppedImageUrl = window.URL.createObjectURL(blob);
//       resolve({ file, croppedImageUrl });
//     }, "image/jpeg");
//   });
// };

// const ImageSelector = React.memo(
//   ({
//     handleFile,
//     type,
//     style,
//     selectedImage,
//     notShow,
//     description,
//     maxFileSize = 1,
//     showRemove = true,
//     aspect = 1,
//     onRemove,
//   }) => {
//     const [image, setImage] = useState(null);
//     const [imageFile, setImageFile] = useState(null);
//     const [finalImage, setFinalImage] = useState(null);
//     const [finalSelectedImage, setFinalSelectedImage] = useState(null);
//     const [finalImageFile, setFinalImageFile] = useState(null);
//     const [isCropModalOpen, setIsCropModalOpen] = useState(false);
//     const [cropActive, setCropActive] = useState(false);
//     const [crop, setCrop] = useState({
//       unit: "%",
//       width: 30,
//       aspect: aspect,
//     });

//     // dECLARING REFS
//     const hiddenFileInput = useRef(null);
//     const imageRef = useRef(null);

//     useEffect(() => {
//       if (imageRef.current && crop.width !== 0 && crop.height !== 0) {
//         makeClientCrop(crop);
//       }
//     }, [crop, imageRef.current]);

//     // Setting initially selected image as final one
//     useEffect(() => {
//       setFinalSelectedImage(selectedImage);
//       setFinalImage(selectedImage);
//     }, [selectedImage]);

//     // handle hidden file input
//     const handleClick = () => {
//       if (hiddenFileInput.current) {
//         hiddenFileInput.current.value = "";
//       }
//       hiddenFileInput.current.click();
//     };

//     // handling remove
//     const handleRemove = () => {
//       setImage(null);
//       setImageFile(null);
//       setFinalImage(null);
//       setFinalImageFile(null);
//       handleFile(null);

//       onRemove();

//       // Clear the file input by setting its value to an empty string
//       if (hiddenFileInput.current) {
//         hiddenFileInput.current.value = "";
//       }
//     };

//     // Step 1
//     const handleImageChange = (event) => {
//       setImage(null);
//       setImageFile(null);
//       const file = event.target.files[0];

//       if (file) {
//         // Check if the file size is less than 1 MB (1 MB = 1024 * 1024 bytes)
//         if (file.size > maxFileSize * 1024 * 1024) {
//           toast.error(`Image size should be less than ${maxFileSize} MB`, {
//             duration: 2000,
//             style: errorStyles,
//           });
//           // setImage(null);
//           return;
//         }

//         if (file.type.startsWith("image/")) {
//           const reader = new FileReader();
//           reader.onload = () => {
//             // Create an image element to get the dimensions
//             const img = new Image();
//             img.src = reader.result;

//             img.onload = () => {
//               // Check if the image width and height are greater than or equal to your minimum size
//               const minWidth = 100; // Set your minimum width
//               const minHeight = 50; // Set your minimum height

//               if (img.width >= minWidth && img.height >= minHeight) {
//                 setImage(reader.result);
//                 setImageFile(file);
//                 setIsCropModalOpen(true);
//               } else {
//                 toast.error(
//                   `Image dimensions should be at least ${minWidth}x${minHeight}`,
//                   {
//                     duration: 2000,
//                     style: errorStyles,
//                   }
//                 );
//               }
//             };
//           };

//           reader.readAsDataURL(file);
//         } else {
//           toast.error("Only JPG, PNG, and JPEG are allowed", {
//             duration: 2000,
//             style: errorStyles,
//           });
//         }
//       } else {
//       }
//     };

//     // HandleModalClose
//     const handleCropModalClose = () => {
//       if (hiddenFileInput.current) {
//         hiddenFileInput.current.value = "";
//       }
//       setIsCropModalOpen(false);
//       setCropActive(false);
//       setImage(null);
//       setImageFile(null);
//       handleFile(null);
//     };

//     // Cropping Functionalities
//     const handleInitialCrop = () => {
//       setCrop({
//         unit: "%",
//         width: 30,
//         aspect: aspect,
//       });
//     };

//     const onImageLoaded = (image) => {
//       imageRef.current = image;

//       const minSize = Math.min(image.width, image.height);
//       const initialCrop = {
//         unit: "%",
//         width: 100, // Set the initial width (in percentage)
//         aspect: aspect, // Set the aspect ratio (1 for a square)
//       };

//       setCrop(initialCrop);
//     };

//     const onCropChange = (newCrop) => {
//       // Ensure the width and height are equal
//       const equalSizeCrop = {
//         ...newCrop,
//         width: Math.min(newCrop.width, newCrop.height),
//         height: Math.min(newCrop.width, newCrop.height),
//       };

//       // aspect===1 ? setCrop(equalSizeCrop):setCrop(newCrop);
//       const cropWithAspect = {
//         ...newCrop,
//         aspect: aspect,
//       };

//       setCrop(cropWithAspect);
//     };

//     const onCropComplete = (crop, percentCrop) => {
//       makeClientCrop(crop);
//     };

//     const makeClientCrop = async (crop) => {
//       if (imageRef.current && crop?.width && crop?.height) {
//         const minSize = Math.min(crop.width, crop.height);
//         let updatedCrop = {
//           ...crop,
//           width: crop.width, // default width
//           height: crop.height, // default height
//         };

//         if (aspect === 1) {
//           updatedCrop = {
//             ...crop,
//             width: minSize,
//             height: minSize,
//           };
//         }
//         const { file, croppedImageUrl } = await getCroppedImg(
//           imageRef.current,
//           updatedCrop,
//           "newFile.jpeg"
//         );
//         setFinalImage(croppedImageUrl);
//         // setSrc(croppedImageUrl)
//         setFinalImageFile(file);
//       }
//     };

//     // handling direct confirm
//     const handleDirectConfirm = () => {
//       handleFile(imageFile); //emit file to parent
//       setFinalImage(image); // set initial image as final
//       setIsCropModalOpen(false); // close the crop modal
//     };

//     // handle crop confirm
//     const handeConfirmCrop = () => {
//       makeClientCrop();
//       handleFile(finalImageFile);
//       setCropActive(false);
//       setIsCropModalOpen(false);
//     };

//     // Styles
//     const styles = {
//       ...style,
//     };

//     const ImageSelectorStyle = {
//       background: "#181f39",
//       maxWidth: "190px",
//       minWidth: "100px",
//       maxHeight: "60px",
//       minHeight: "60px",
//       aspectRatio: 4 / 1,
//       objectPosition: "center",
//       objectFit: "contain",
//     };

//     return (
//       <>
//         <div className="image-selector">
//           {finalSelectedImage ? (
//             <>
//               <div
//                 style={{
//                   padding: "10px 15px",
//                   alignItems: "center",
//                   display: "flex",
//                   justifyContent: "center",
//                   cursor: "pointer",
//                   width: "224px",
//                   background: "#181f39",
//                   borderRadius: "8px",
//                 }}
//               >
//                 <img
//                   src={finalSelectedImage}
//                   alt=""
//                   loading="lazy"
//                   // className="image-preview"
//                   style={ImageSelectorStyle}
//                 />
//               </div>
//             </>
//           ) : (
//             <div className={"custom_ui"} onClick={handleClick}>
//               <Upload />
//               <div className={"placeholder"}>{"Upload Logo"}</div>
//             </div>
//           )}

//           {!notShow && (
//             <>
//               <div>
//                 <p
//                   className="view-muted mb-2"
//                   style={{
//                     minWidth: "248px",
//                     fontSize: "14px",
//                     color: "#555f6d",
//                   }}
//                 >
//                   {description}
//                 </p>
//                 <div className="d-flex">
//                   <CustomButton
//                     icon={finalSelectedImage ? <EditBlue /> : <Upload />}
//                     text={finalSelectedImage ? "Edit" : "Upload"}
//                     type={
//                       finalSelectedImage
// ? "btn-outline-primary"
// : "btn-outline-dark"
//                     }
//                     handleClick={handleClick}
//                   />
//                   {finalSelectedImage && showRemove && (
//                     <CustomButton
//                       icon={<Delete />}
//                       text="Remove"
//                       classes="ms-3"
//                       type="btn-outline-danger"
//                       handleClick={handleRemove}
//                     />
//                   )}
//                 </div>
//               </div>

//               <input
//                 type="file"
//                 onChange={handleImageChange}
//                 accept=".jpg, .jpeg, .png"
//                 ref={hiddenFileInput}
//                 style={{ display: "none" }}
//               />

//               {isCropModalOpen && (
//                 <Modal
//                   isActive={isCropModalOpen}
//                   onClose={handleCropModalClose}
//                   title="Confirm Image"
//                   width="550px"
//                   bodyStyles={{ paddingLeft: "16px", paddingRight: "16px" }}
//                 >
//                   <>
//                     {!cropActive && (
//                       <div style={{ width: "100%" }}>
//                         <img
//                           src={image}
//                           style={{ width: "100%" }}
//                           loading="lazy"
//                         ></img>
//                         <div className="image-bottom-container mt-2 d-flex justify-content-center gap-2">
//                           <button
//                             className="btn btn-outline-primary"
//                             onClick={() => {
//                               // return handleInitialCrop(), setCropActive(true);
//                               handleInitialCrop();
//                               setCropActive(true);
//                             }}
//                           >
//                             Crop
//                           </button>
//                           <button
//                             className="btn btn-primary"
//                             onClick={handleDirectConfirm}
//                           >
//                             Confirm
//                           </button>
//                           {/* <button className="btn btn-outline-danger" onClick={()=>{return (setImageCancel(true),setCropModal(false))}}>Cancel</button> */}
//                           {/* onClick={()=>{return (setSrc(''),setCroppedImageUrl(''))}} */}
//                         </div>
//                       </div>
//                     )}
//                     {cropActive && (
//                       <div>
//                         <ReactCrop
//                           src={image}
//                           crop={crop}
//                           onImageLoaded={onImageLoaded}
//                           onComplete={onCropComplete}
//                           onChange={onCropChange}
//                           allowResize={true}
//                           aspect={aspect}
//                         />
//                         <div
//                           style={{
//                             width: "100%",
//                             display: "flex",
//                             justifyContent: "center",
//                             gap: "20px",
//                           }}
//                         >
//                           <button
//                             className="btn btn-outline-primary"
//                             onClick={handeConfirmCrop}
//                           >
//                             Confirm Crop
//                           </button>
//                           <button
//                             className="btn btn-outline-danger"
//                             onClick={handleCropModalClose}
//                           >
//                             Cancel
//                           </button>
//                         </div>
//                       </div>
//                     )}
//                   </>
//                 </Modal>
//               )}
//             </>
//           )}
//         </div>
//         {finalSelectedImage && (
//           <div
//             style={{
//               minWidth: "248px",
//               fontSize: "14px",
//               color: "#555f6d",
//               marginLeft: "10px",
//               marginTop: "5px",
//               display: "flex",
//               gap: "5px",
//               alignItems: "center",
//               justifyContent: "start",
//             }}
//           >
//             <Info />
//             This will appear exactly in your business profile.
//           </div>
//         )}
//       </>
//     );
//   }
// );

// export default ImageSelector;

// import React, { useRef, useState } from "react"; // Import the CSS file for styling
// import toast from "react-hot-toast";
// import { errorStyles } from "../../../assets/styles/components/toast";
// import Upload from "../../icons/Upload";
// import Error from "../Error";
// import styles from "./index.module.scss";

// const ImageSelector = ({
//   placeholder = "Select An Image",
//   handleFile,
//   maxFileSize,
//   aspect = 1,
//   touched,
//   errors,
//   customStyles,
//   multiple = false,
//   required,
// }) => {
//   const [imageFile, setImageFile] = useState(null);
//   const fileInputRef = useRef(null);

//   const handleClick = () => {
//     fileInputRef.current.click(); // Trigger the hidden input field
//   };
//   // Step 1
//   const handleChange = (event) => {
//     setImageFile(null);
//     const file = event.target.files[0];

//     const isExcel =
//       file.type ===
//         "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
//       file.type === "application/vnd.ms-excel";
//     const isWordDoc =
//       file.type === "application/msword" || // .doc
//       file.type ===
//         "application/vnd.openxmlformats-officedocument.wordprocessingml.document"; // .docx
//     if (file) {
//       // Check if the file size is less than 1 MB (1 MB = 1024 * 1024 bytes)
//       if (file.size > maxFileSize * 1024 * 1024) {
//         toast.error(`Image size should be less than ${maxFileSize} MB`, {
//           duration: 2000,
//           style: errorStyles,
//         });
//         return;
//       }

//       if (file.type.startsWith("image/")) {
//         const reader = new FileReader();
//         reader.onload = () => {
//           // Create an image element to get the dimensions
//           const img = new Image();
//           img.src = reader.result;

//           img.onload = () => {
//             // Check if the image width and height are greater than or equal to your minimum size
//             const minWidth = 100; // Set your minimum width
//             const minHeight = 100; // Set your minimum height

//             if (img.width >= minWidth && img.height >= minHeight) {
//               setImageFile(file);
//               handleFile(file);
//             } else {
//               toast.error(
//                 `Image dimensions should be at least ${minWidth}x${minHeight}`,
//                 {
//                   duration: 2000,
//                   style: errorStyles,
//                 }
//               );
//             }
//           };
//         };
//         reader.readAsDataURL(file);
//       } else if (file.type === "application/pdf" || isExcel || isWordDoc) {
//         // Handle PDF file
//         setImageFile(file);
//         handleFile(file);
//       } else {
//         toast.error("Only JPG, PNG,PDF, XLSX and JPEG are allowed", {
//           duration: 2000,
//           style: errorStyles,
//         });
//       }
//     } else {
//       // console.error("Please select a valid image file.");
//     }
//   };

//   return (
//     <>
//       <div className={styles.image_selector} style={customStyles}>
//         <div className={styles.custom_ui} onClick={handleClick}>
//           <Upload />
//           <div
//             className={`${styles.placeholder} ${
//               required ? "required-field" : ""
//             }`}
//           >
//             {placeholder}
//           </div>
//         </div>
//         {multiple
//           ? ""
//           : imageFile && (
//               <div className={styles.image_name}>{imageFile?.name}</div>
//             )}

//         <input
//           type="file"
//           accept="image/pdf/xls/xlsx/doc/docx*"
//           ref={fileInputRef}
//           style={{ display: "none" }} // Hide the actual file input
//           onChange={handleChange}
//         />
//       </div>
//       {touched && errors ? <Error error={errors} type="small" /> : null}
//     </>
//   );
// };

// export default ImageSelector;

// Changed the code to crop the uploaded image
import React, { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import ReactCrop from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { errorStyles } from "../../../assets/styles/components/toast";
import CustomButton from "../../atoms/CustomButton";
import Modal from "../../atoms/modals/Modal";
import Delete from "../../icons/Delete";
import EditBlue from "../../icons/EditBlue";
import Info from "../../icons/Info";
import Upload from "../../icons/Upload";
import "./style.scss";
// import ImagePreviewModal from "../ui/modals/ImagePreviewModal";
const getCroppedImg = (image, crop, fileName) => {
  const canvas = document.createElement("canvas");
  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;
  canvas.width = crop.width;
  canvas.height = crop.height;
  const ctx = canvas.getContext("2d");

  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    crop.width * scaleX,
    crop.height * scaleY,
    0,
    0,
    crop.width,
    crop.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Canvas is empty"));
        return;
      }

      const file = new File([blob], fileName, { type: "image/jpeg" });
      blob.name = fileName;
      window.URL.revokeObjectURL(image.src);
      const croppedImageUrl = window.URL.createObjectURL(blob);
      resolve({ file, croppedImageUrl });
    }, "image/jpeg");
  });
};

const ImageSelector = React.memo(
  ({
    handleFile,
    type,
    style,
    selectedImage,
    notShow,
    description,
    maxFileSize = 1,
    showRemove = true,
    aspect = 1,
    onRemove,
    isS3Link = false,
  }) => {
    const [image, setImage] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [finalImage, setFinalImage] = useState(null);
    const [finalSelectedImage, setFinalSelectedImage] = useState(null);
    const [finalImageFile, setFinalImageFile] = useState(null);
    const [isCropModalOpen, setIsCropModalOpen] = useState(false);
    const [cropActive, setCropActive] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [crop, setCrop] = useState({
      unit: "%",
      width: 30,
      aspect: aspect,
    });

    // dECLARING REFS
    const hiddenFileInput = useRef(null);
    const imageRef = useRef(null);

    useEffect(() => {
      if (imageRef.current && crop.width !== 0 && crop.height !== 0) {
        makeClientCrop(crop);
      }
    }, [crop, imageRef.current]);

    // Setting initially selected image as final one
    useEffect(() => {
      setFinalSelectedImage(selectedImage);
      setFinalImage(selectedImage);
    }, [selectedImage]);

    // const handleEditS3Image = async () => {
    //   setIsLoading(true);
    //   try {
    //     // For S3 images, we need to fetch them first to work with them
    //     const response = await fetch(
    //       "https://images.unsplash.com/photo-1575936123452-b67c3203c357?q=80&w=2070"
    //     );
    //     if (!response.ok) {
    //       throw new Error("Failed to fetch the image");
    //     }

    //     const blob = await response.blob();
    //     const file = new File([blob], "image-from-s3.jpg", {
    //       type: blob.type,
    //     });

    //     const reader = new FileReader();

    //     reader.onload = () => {
    //       setImage(reader.result);
    //       setImageFile(file);
    //       setIsCropModalOpen(true);
    //       setIsLoading(false);
    //     };

    //     reader.readAsDataURL(file);
    //   } catch (error) {
    //     toast.error("Failed to load image from S3", {
    //       duration: 2000,
    //       style: errorStyles,
    //     });
    //     setIsLoading(false);
    //   }
    // };

    const handleEditS3Image = async () => {
      setIsLoading(true);
      try {
        // Use fetch with appropriate headers
        const response = await fetch(selectedImage, {
          method: "GET",
          headers: {
            "Cache-Control": "no-cache",
          },
          mode: "cors", // Try with cors mode explicitly
        });

        if (!response.ok) {
          throw new Error(
            `Failed to fetch the image: ${response.status} ${response.statusText}`
          );
        }

        const blob = await response.blob();

        if (blob.size === 0) {
          throw new Error("Received empty blob");
        }

        const file = new File([blob], "image-from-s3.jpg", { type: blob.type });

        const reader = new FileReader();

        // This is important - set up the onload handler BEFORE calling readAsDataURL
        reader.onload = (event) => {
          // console.log(
          //   "FileReader loaded",
          //   event.target.result ? "with data" : "without data"
          // );
          if (!event.target.result) {
            throw new Error("FileReader result is null");
          }

          setImage(event.target.result);
          setImageFile(file);
          setIsCropModalOpen(true);
          setIsLoading(false);
        };

        reader.onerror = (error) => {
          console.error("FileReader error:", error);
          toast.error("Error reading image data", {
            duration: 2000,
            style: errorStyles,
          });
          setIsLoading(false);
        };

        reader.readAsDataURL(file);
      } catch (error) {
        console.error("Error handling S3 image:", error);
        toast.error(`Failed to load image: ${error.message}`, {
          duration: 2000,
          style: errorStyles,
        });
        setIsLoading(false);
      }
    };

    // handle hidden file input
    const handleClick = () => {
      if (isS3Link && selectedImage) {
        // If it's an S3 link, handle it differently
        handleEditS3Image();
        return;
      }

      if (selectedImage && !isS3Link) {
        // Similar to handleEditS3Image but for local images
        const img = new Image();
        img.onload = () => {
          setImage(selectedImage);

          // We need to convert the image URL to a file
          fetch(selectedImage)
            .then((res) => res.blob())
            .then((blob) => {
              const file = new File([blob], "image-to-recrop.jpg", {
                type: "image/jpeg",
              });
              setImageFile(file);
              setIsCropModalOpen(true);
            })
            .catch((err) => {
              toast.error("Failed to process the image", {
                duration: 2000,
                style: errorStyles,
              });
            });
        };

        img.src = selectedImage;
        return;
      }

      if (hiddenFileInput.current) {
        hiddenFileInput.current.value = "";
      }
      hiddenFileInput.current.click();
    };

    // handling remove
    const handleRemove = () => {
      setImage(null);
      setImageFile(null);
      setFinalImage(null);
      setFinalImageFile(null);
      handleFile(null);

      onRemove();

      // Clear the file input by setting its value to an empty string
      if (hiddenFileInput.current) {
        hiddenFileInput.current.value = "";
      }
    };

    // Step 1
    const handleImageChange = (event) => {
      setImage(null);
      setImageFile(null);
      const file = event.target.files[0];

      if (file) {
        // Check if the file size is less than 1 MB (1 MB = 1024 * 1024 bytes)
        if (file.size > maxFileSize * 1024 * 1024) {
          toast.error(`Image size should be less than ${maxFileSize} MB`, {
            duration: 2000,
            style: errorStyles,
          });
          // setImage(null);
          return;
        }

        if (file.type.startsWith("image/")) {
          const reader = new FileReader();
          reader.onload = () => {
            // Create an image element to get the dimensions
            const img = new Image();
            img.src = reader.result;

            img.onload = () => {
              // Check if the image width and height are greater than or equal to your minimum size
              const minWidth = 100; // Set your minimum width
              const minHeight = 50; // Set your minimum height

              if (img.width >= minWidth && img.height >= minHeight) {
                setImage(reader.result);
                setImageFile(file);
                setIsCropModalOpen(true);
              } else {
                toast.error(
                  `Image dimensions should be at least ${minWidth}x${minHeight}`,
                  {
                    duration: 2000,
                    style: errorStyles,
                  }
                );
              }
            };
          };

          reader.readAsDataURL(file);
        } else {
          toast.error("Only JPG, PNG, and JPEG are allowed", {
            duration: 2000,
            style: errorStyles,
          });
        }
      } else {
      }
    };

    // HandleModalClose
    const handleCropModalClose = () => {
      if (hiddenFileInput.current) {
        hiddenFileInput.current.value = "";
      }
      setIsCropModalOpen(false);
      setCropActive(false);
      setImage(null);
      setImageFile(null);
      // handleFile(null);
    };

    // Cropping Functionalities
    const handleInitialCrop = () => {
      setCrop({
        unit: "%",
        width: 30,
        aspect: aspect,
      });
    };

    const onImageLoaded = (image) => {
      imageRef.current = image;

      const minSize = Math.min(image.width, image.height);
      const initialCrop = {
        unit: "%",
        width: 100, // Set the initial width (in percentage)
        aspect: aspect, // Set the aspect ratio (1 for a square)
      };

      setCrop(initialCrop);
    };

    const onCropChange = (newCrop) => {
      // Ensure the width and height are equal
      const equalSizeCrop = {
        ...newCrop,
        width: Math.min(newCrop.width, newCrop.height),
        height: Math.min(newCrop.width, newCrop.height),
      };

      // aspect===1 ? setCrop(equalSizeCrop):setCrop(newCrop);
      const cropWithAspect = {
        ...newCrop,
        aspect: aspect,
      };

      setCrop(cropWithAspect);
    };

    const onCropComplete = (crop, percentCrop) => {
      makeClientCrop(crop);
    };

    const makeClientCrop = async (crop) => {
      if (imageRef.current && crop?.width && crop?.height) {
        const minSize = Math.min(crop.width, crop.height);
        let updatedCrop = {
          ...crop,
          width: crop.width, // default width
          height: crop.height, // default height
        };

        if (aspect === 1) {
          updatedCrop = {
            ...crop,
            width: minSize,
            height: minSize,
          };
        }
        const { file, croppedImageUrl } = await getCroppedImg(
          imageRef.current,
          updatedCrop,
          "newFile.jpeg"
        );
        setFinalImage(croppedImageUrl);
        // setSrc(croppedImageUrl)
        setFinalImageFile(file);
      }
    };

    // handling direct confirm
    const handleDirectConfirm = () => {
      handleFile(imageFile); //emit file to parent
      setFinalImage(image); // set initial image as final
      setIsCropModalOpen(false); // close the crop modal
    };

    // handle crop confirm
    const handeConfirmCrop = () => {
      makeClientCrop();
      handleFile(finalImageFile);
      setCropActive(false);
      setIsCropModalOpen(false);
    };

    // Styles
    const styles = {
      ...style,
    };

    const ImageSelectorStyle = {
      background: "#181f39",
      maxWidth: "190px",
      minWidth: "100px",
      maxHeight: "60px",
      minHeight: "60px",
      aspectRatio: 4 / 1,
      objectPosition: "center",
      objectFit: "contain",
    };

    return (
      <>
        <div className="image-selector">
          {finalSelectedImage ? (
            <>
              <div
                style={{
                  padding: "10px 15px",
                  alignItems: "center",
                  display: "flex",
                  justifyContent: "center",
                  cursor: "pointer",
                  width: "224px",
                  background: "#181f39",
                  borderRadius: "8px",
                }}
              >
                <img
                  src={finalSelectedImage}
                  alt=""
                  loading="lazy"
                  // className="image-preview"
                  style={ImageSelectorStyle}
                />
              </div>
            </>
          ) : (
            <div className={"custom_ui"} onClick={handleClick}>
              <Upload />
              <div className={"placeholder"}>{"Upload Logo"}</div>
            </div>
          )}

          {!notShow && (
            <>
              <div>
                <p
                  className="view-muted mb-2"
                  style={{
                    minWidth: "257px",
                    fontSize: "14px",
                    color: "#555f6d",
                  }}
                >
                  {description}
                </p>
                <div className="d-flex">
                  <CustomButton
                    icon={finalSelectedImage ? <EditBlue /> : <Upload />}
                    text={finalSelectedImage ? "Edit" : "Upload"}
                    type={
                      finalSelectedImage
                        ? "btn-outline-primary"
                        : "btn-outline-dark"
                    }
                    handleClick={handleClick}
                  />
                  {finalSelectedImage && showRemove && (
                    <CustomButton
                      icon={<Delete />}
                      text="Remove"
                      classes="ms-3"
                      type="btn-outline-danger"
                      handleClick={handleRemove}
                    />
                  )}
                </div>
              </div>

              <input
                type="file"
                onChange={handleImageChange}
                accept=".jpg, .jpeg, .png"
                ref={hiddenFileInput}
                style={{ display: "none" }}
              />

              {isCropModalOpen && (
                <Modal
                  isActive={isCropModalOpen}
                  onClose={handleCropModalClose}
                  title="Confirm Image"
                  width="550px"
                  bodyStyles={{ paddingLeft: "16px", paddingRight: "16px" }}
                >
                  <>
                    {!cropActive && (
                      <div style={{ width: "100%" }}>
                        <img
                          src={image}
                          style={{ width: "100%" }}
                          loading="lazy"
                        ></img>
                        <div className="image-bottom-container mt-2 d-flex justify-content-center gap-2">
                          <button
                            className="btn btn-outline-primary"
                            onClick={() => {
                              // return handleInitialCrop(), setCropActive(true);
                              handleInitialCrop();
                              setCropActive(true);
                            }}
                          >
                            Crop
                          </button>
                          <button
                            className="btn btn-primary"
                            onClick={handleDirectConfirm}
                          >
                            Confirm
                          </button>
                          {/* <button className="btn btn-outline-danger" onClick={()=>{return (setImageCancel(true),setCropModal(false))}}>Cancel</button> */}
                          {/* onClick={()=>{return (setSrc(''),setCroppedImageUrl(''))}} */}
                        </div>
                      </div>
                    )}
                    {cropActive && (
                      <div>
                        <ReactCrop
                          src={image}
                          crop={crop}
                          onImageLoaded={onImageLoaded}
                          onComplete={onCropComplete}
                          onChange={onCropChange}
                          allowResize={true}
                          aspect={aspect}
                        />
                        <div
                          style={{
                            width: "100%",
                            display: "flex",
                            justifyContent: "center",
                            gap: "20px",
                          }}
                        >
                          <button
                            className="btn btn-outline-primary"
                            onClick={handeConfirmCrop}
                          >
                            Confirm Crop
                          </button>
                          <button
                            className="btn btn-outline-danger"
                            onClick={handleCropModalClose}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                </Modal>
              )}
            </>
          )}
        </div>
        {finalSelectedImage && (
          <div
            style={{
              minWidth: "248px",
              fontSize: "14px",
              color: "#555f6d",
              marginLeft: "10px",
              marginTop: "5px",
              display: "flex",
              gap: "5px",
              alignItems: "center",
              justifyContent: "start",
            }}
          >
            <Info />
            This will appear exactly in your business profile.
          </div>
        )}
      </>
    );
  }
);

export default ImageSelector;
