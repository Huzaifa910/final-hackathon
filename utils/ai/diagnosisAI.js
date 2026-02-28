import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const DiagnosisSchema = z.object({
    riskLevel: z.enum(["low", "medium", "high"]),
    aiResponse: z.string().min(10),
});

export const generateDiagnosisAI = async (symptoms) => {
    if (!process.env.GEMINI_API_KEY) {
        return {
            riskLevel: "low",
            aiResponse:
                "AI key not configured. Basic guidance: rest, hydration, and consult a doctor if symptoms worsen.",
        };
    }

    const prompt = `
You are a clinical triage assistant. Return ONLY JSON matching the schema.
- riskLevel: low|medium|high
- aiResponse: short, patient-friendly guidance (NOT a diagnosis), include an emergency disclaimer.

Symptoms: ${symptoms}
`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash", 
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseJsonSchema: zodToJsonSchema(DiagnosisSchema),
        },
    });

    const data = DiagnosisSchema.parse(JSON.parse(response.text));
    return data;
};