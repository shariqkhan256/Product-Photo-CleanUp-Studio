import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload size limit to handle high-resolution base64 product images
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Helper to get initialized GoogleGenAI instance safely
  function getGeminiAI() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing.");
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      hasApiKey: !!process.env.GEMINI_API_KEY,
      time: new Date().toISOString(),
    });
  });

  // AI Product Photo Edit / Background Removal Endpoint
  app.post("/api/edit-photo", async (req, res) => {
    try {
      const {
        image,          // base64 image string (with or without data prefix)
        mimeType = "image/png",
        instruction,    // Natural language prompt (e.g., "Remove background and place on pure white")
        aspectRatio = "1:1",
        mode = "edit"   // edit | cleanup | bg_remove | bg_replace
      } = req.body;

      if (!image) {
        return res.status(400).json({ error: "Missing required image data." });
      }

      if (!instruction && mode !== "bg_remove") {
        return res.status(400).json({ error: "Missing prompt instruction." });
      }

      // Clean up base64 string if data URL prefix exists
      let cleanBase64 = image;
      let detectedMimeType = mimeType;
      if (image.startsWith("data:")) {
        const matches = image.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          detectedMimeType = matches[1];
          cleanBase64 = matches[2];
        } else {
          cleanBase64 = image.split(",")[1] || image;
        }
      }

      const ai = getGeminiAI();

      // Build precise prompt instruction tailored for product photography studio standard
      let finalPrompt = "";
      if (mode === "bg_remove") {
        finalPrompt = "Edit this product photograph to isolate the primary product completely. Remove the original background, leaving a solid pure white background (HEX #FFFFFF). Preserve sharp product edges, original texture, and add a subtle, realistic soft contact shadow directly underneath the product to ground it naturally.";
      } else if (mode === "cleanup") {
        finalPrompt = `Edit this product photograph to clean it up: ${instruction || "Remove dust particles, fingerprint smudges, surface glare, scratches, and unwanted background clutter while keeping the product details crisp and original."}`;
      } else {
        finalPrompt = `You are a world-class professional commercial product photography editing assistant. Perform the following edit on this product photo: "${instruction}". Keep the main product item perfectly intact, sharp, and recognizable, while seamlessly modifying the background, studio lighting, or surface appearance according to the instruction.`;
      }

      // Attempt image generation/editing with supported nano banana models
      const modelsToTry = [
        "gemini-3.1-flash-lite-image",
        "gemini-3.1-flash-image"
      ];

      let lastError: any = null;
      let resultImageBase64: string | null = null;
      let resultMimeType = "image/png";
      let textExplanation = "";

      for (const modelName of modelsToTry) {
        try {
          console.log(`[API /api/edit-photo] Attempting model: ${modelName}...`);
          
          const parts: any[] = [
            {
              inlineData: {
                data: cleanBase64,
                mimeType: detectedMimeType,
              },
            },
            {
              text: finalPrompt,
            },
          ];

          const config: any = {
            imageConfig: {
              aspectRatio: aspectRatio || "1:1"
            }
          };

          const response = await ai.models.generateContent({
            model: modelName,
            contents: { parts },
            config
          });

          if (response.candidates?.[0]?.content?.parts) {
            for (const part of response.candidates[0].content.parts) {
              if (part.inlineData) {
                resultImageBase64 = part.inlineData.data;
                if (part.inlineData.mimeType) {
                  resultMimeType = part.inlineData.mimeType;
                }
              } else if (part.text) {
                textExplanation += part.text + " ";
              }
            }
          }

          if (resultImageBase64) {
            console.log(`[API /api/edit-photo] Successfully generated image with ${modelName}`);
            break;
          } else if (textExplanation && !resultImageBase64) {
            console.log(`[API /api/edit-photo] ${modelName} returned text description without image inlineData.`);
          }
        } catch (err: any) {
          console.warn(`[API /api/edit-photo] Model ${modelName} attempt failed:`, err?.message || err);
          lastError = err;
        }
      }

      if (resultImageBase64) {
        return res.json({
          success: true,
          imageUrl: `data:${resultMimeType};base64,${resultImageBase64}`,
          explanation: textExplanation.trim() || "Image updated successfully based on your instructions.",
        });
      }

      // Check if error is due to quota limit or permission
      const errMsg = lastError?.message || "";
      const isQuotaError = errMsg.includes("429") || errMsg.includes("quota") || errMsg.includes("RESOURCE_EXHAUSTED");

      return res.json({
        success: false,
        quotaExceeded: isQuotaError,
        error: isQuotaError 
          ? "Gemini Image API quota limit reached on free tier. Using Instant Studio Cutout Engine fallback." 
          : (lastError?.message || "Could not edit image with the current prompt."),
        details: textExplanation.trim() || "Image editing model requires standard access quota.",
      });

    } catch (error: any) {
      console.error("[API /api/edit-photo Error]:", error);
      return res.status(500).json({
        success: false,
        error: error?.message || "Failed to process photo edit request.",
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
