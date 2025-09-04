// // CropModal.js
import React, { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import getCroppedImg from "./CropImage"; // custom helper (see below)
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";

const CropModal = ({ imageSrc, onClose, onCropDone, cropType }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const onCropAreaComplete = useCallback((_, areaPixels) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  const handleDone = async () => {
    try {
      const outputWidth = cropType === "logo" ? 168 : 43;
      const outputHeight = cropType === "logo" ? 40 : 40;
      const croppedImage = await getCroppedImg(
        imageSrc,
        croppedAreaPixels,
        outputWidth,
        outputHeight
      );
      onCropDone(croppedImage);
    } catch (err) {
      console.error("Crop failed", err);
    }
  };

  const aspectRatio = cropType === "logo" ? 168 / 40 : 43 / 40;

  return (
    <Modal show onHide={onClose} size="lg" centered>
      <Modal.Body style={{ position: "relative", height: 400 }}>
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={aspectRatio}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={onCropAreaComplete}
        />
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleDone}>
          Crop
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default CropModal;
