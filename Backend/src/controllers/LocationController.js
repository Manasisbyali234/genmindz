import Location from "../models/LocationModel.js";

// Create a Location
export const LocationCreate = async (req, res) => {
  try {
    let { name, adminId } = req.body;
    name = name.trim().toLowerCase();
    const existingLocation = await Location.findOne({
      name,
      createdBy: adminId,
    });
    if (existingLocation) {
      return res
        .status(400)
        .json({ message: "Location already exists in this company!" });
    }

    const locations = new Location({ name, createdBy: adminId });
    await locations.save();
    res.status(201).json(locations);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error creating locations", error: error.message });
  }
};

// Fetch all locations
export const getLocations = async (req, res) => {
  try {
    const { adminId } = req.query;
    if (!adminId) {
      return res.status(400).json({ message: "Admin ID is required" });
    }
    const locations = await Location.find({ createdBy: adminId });
    res.status(200).json(locations);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching locations",
      error,
    });
  }
};

//Delete a location
export const delLocations = async (req, res) => {
  try {
    const { locId } = req.params;
    const loation = await Location.findByIdAndDelete(locId);
    if (!loation) {
      return res.status(400).json({
        message: "Location not found",
      });
    }
    res.status(200).json({
      message: "Location deleted successfully!",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Internal server error",
    });
  }
};
