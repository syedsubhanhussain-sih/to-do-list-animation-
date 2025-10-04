// src/ai/flows/suggest-hyperspeed-settings.ts
'use server';
/**
 * @fileOverview Suggests Hyperspeed settings based on a user's description or preference.
 *
 * - suggestHyperspeedSettings - A function that suggests Hyperspeed settings.
 * - SuggestHyperspeedSettingsInput - The input type for the suggestHyperspeedSettings function.
 * - SuggestHyperspeedSettingsOutput - The return type for the suggestHyperspeedSettings function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestHyperspeedSettingsInputSchema = z.object({
  preference: z
    .string()
    .describe("A description of the desired Hyperspeed settings, like 'a neon-lit cyberpunk city'"),
});
export type SuggestHyperspeedSettingsInput = z.infer<typeof SuggestHyperspeedSettingsInputSchema>;

const SuggestHyperspeedSettingsOutputSchema = z.object({
  settings: z.object({
    distortion: z.string().describe('The distortion effect to use.'),
    lanesPerRoad: z.number().describe('The number of lanes per road.'),
    speedUp: z.number().describe('The speed up factor.'),
    carLightsFade: z.number().describe('The car lights fade value.'),
    colors: z.object({
      roadColor: z.number().describe('The road color.'),
      islandColor: z.number().describe('The island color.'),
      background: z.number().describe('The background color.'),
      shoulderLines: z.number().describe('The shoulder lines color.'),
      brokenLines: z.number().describe('The broken lines color.'),
      leftCars: z.array(z.number()).describe('The left cars colors.'),
      rightCars: z.array(z.number()).describe('The right cars colors.'),
      sticks: z.number().describe('The sticks color.'),
    }).describe('The color settings for the Hyperspeed effect.'),
  }).describe('Suggested Hyperspeed settings based on the user preference.'),
});
export type SuggestHyperspeedSettingsOutput = z.infer<typeof SuggestHyperspeedSettingsOutputSchema>;

export async function suggestHyperspeedSettings(input: SuggestHyperspeedSettingsInput): Promise<SuggestHyperspeedSettingsOutput> {
  return suggestHyperspeedSettingsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestHyperspeedSettingsPrompt',
  input: {schema: SuggestHyperspeedSettingsInputSchema},
  output: {schema: SuggestHyperspeedSettingsOutputSchema},
  prompt: `You are an expert in creating visually appealing Hyperspeed settings. Given the user's preference, suggest suitable settings.

User Preference: {{{preference}}}

Return the settings object with appropriate values.`,
});

const suggestHyperspeedSettingsFlow = ai.defineFlow(
  {
    name: 'suggestHyperspeedSettingsFlow',
    inputSchema: SuggestHyperspeedSettingsInputSchema,
    outputSchema: SuggestHyperspeedSettingsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
