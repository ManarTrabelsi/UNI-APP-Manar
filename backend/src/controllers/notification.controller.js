const {
  getNotifications,
  marquerCommeLue,
  marquerToutesCommeLues,
  compterNonLues,
} = require("../services/notification.service");

// ========== MES NOTIFICATIONS ==========
exports.mesNotifications = async (req, res) => {
  try {
    const { limit = 20, nonLues } = req.query;
    
    const notifications = await getNotifications(req.user._id, {
      limit: parseInt(limit),
      nonLues: nonLues === "true",
    });

    const count = await compterNonLues(req.user._id);

    res.json({
      success: true,
      count,
      nonLues: count,
      notifications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MARQUER COMME LUE ==========
exports.marquerLue = async (req, res) => {
  try {
    const notification = await marquerCommeLue(req.params.id, req.user._id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification non trouvée",
      });
    }

    res.json({
      success: true,
      message: "Notification marquée comme lue",
      notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MARQUER TOUTES COMME LUES ==========
exports.marquerToutesLues = async (req, res) => {
  try {
    await marquerToutesCommeLues(req.user._id);

    res.json({
      success: true,
      message: "Toutes les notifications ont été marquées comme lues",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== COMPTER NON LUES ==========
exports.compterNonLues = async (req, res) => {
  try {
    const count = await compterNonLues(req.user._id);

    res.json({
      success: true,
      count,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
