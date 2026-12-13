const Provider = require("../models/Provider.js");

/**
 * @desc    Get all active providers (with optional search)
 * @route   GET /api/providers
 * @access  Public
 */
const getProviders = async (req, res, next) => {
  try {
    const { search, providerType } = req.query;

    const query = {
      isActive: true,
    };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (providerType) {
      query.providerType = providerType;
    }

    const providers = await Provider.find(query).sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: providers.length,
      data: providers,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get single provider by ID
 * @route   GET /api/providers/:id
 * @access  Public
 */
const getProviderById = async (req, res, next) => {
  try {
    const provider = await Provider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: provider,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create a new provider
 * @route   POST /api/providers
 * @access  Private/Admin
 */
const createProvider = async (req, res, next) => {
  try {
    const providerData = { ...req.body };

    // Prevent manual setting of protected verification fields
    delete providerData.isVerified;
    delete providerData.verifiedAt;

    const provider = await Provider.create(providerData);

    return res.status(201).json({
      success: true,
      message: "Provider created successfully",
      data: provider,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update provider details
 * @route   PUT /api/providers/:id
 * @access  Private/Admin
 */
const updateProvider = async (req, res, next) => {
  try {
    const updates = { ...req.body };

    // Prevent updating protected fields
    delete updates._id;
    delete updates.isVerified;
    delete updates.verifiedAt;

    const provider = await Provider.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Provider updated successfully",
      data: provider,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Soft-delete a provider (set isActive to false)
 * @route   DELETE /api/providers/:id
 * @access  Private/Admin
 */
const deleteProvider = async (req, res, next) => {
  try {
    const provider = await Provider.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Provider deactivated successfully",
      data: provider,
    });
  } catch (error) {
    return next(error);
  }
};

const providerController = {
  getProviders,
  getProviderById,
  createProvider,
  updateProvider,
  deleteProvider,
}
module.exports = providerController;