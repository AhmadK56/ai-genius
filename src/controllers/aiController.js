// src/controllers/aiController.js

// ─────────────────────────────────────────────
// TASK 4: Mock AI Endpoints
// ─────────────────────────────────────────────

/**
 * GET /api/ai/free-model
 * Accessible by ALL logged-in users (Free_User, Premium_User, Admin)
 */
const getFreeModel = (req, res) => {
  res.status(200).json({
    status: "success",
    message: "✅ Free AI model response.",
    data: {
      model: "ai-genius-lite-v1",
      response: "Hello! I'm the free AI model. I can help with basic text generation.",
      accessedBy: {
        id: req.user.id,
        email: req.user.email,
        role: req.user.role,
      },
      tokensUsed: 42,
      tier: "FREE",
    },
  });
};

/**
 * POST /api/ai/premium-model
 * Accessible only by Premium_User and Admin
 */
const usePremiumModel = (req, res) => {
  const { prompt } = req.body;

  res.status(200).json({
    status: "success",
    message: "✅ Premium AI model response.",
    data: {
      model: "ai-genius-pro-v3",
      prompt: prompt || "No prompt provided",
      response:
        "Premium response: Advanced AI generation with higher quality output, longer context, and image capabilities.",
      accessedBy: {
        id: req.user.id,
        email: req.user.email,
        role: req.user.role,
      },
      tokensUsed: 512,
      tier: "PREMIUM",
    },
  });
};

/**
 * DELETE /api/ai/purge-cache
 * Accessible ONLY by Admin
 */
const purgeCache = (req, res) => {
  res.status(200).json({
    status: "success",
    message: "✅ AI model cache purged successfully.",
    data: {
      purgedBy: {
        id: req.user.id,
        email: req.user.email,
        role: req.user.role,
      },
      cacheCleared: ["ai-genius-lite-v1", "ai-genius-pro-v3", "image-gen-v2"],
      timestamp: new Date().toISOString(),
    },
  });
};

module.exports = { getFreeModel, usePremiumModel, purgeCache };
