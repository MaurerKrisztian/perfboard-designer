// Dimming. In version 2 of Espressif's core a sketch sets up a channel and attaches a pin to it, and writes
// to the channel; in version 3 it attaches a pin and writes to that. Both work, one of them in a sketch.
#pragma once
#include "soc/soc_caps.h"
#include <stdint.h>
#include <stdbool.h>
typedef enum {NOTE_C, NOTE_Cs, NOTE_D, NOTE_Eb, NOTE_E, NOTE_F, NOTE_Fs, NOTE_G, NOTE_Gs, NOTE_A, NOTE_Bb, NOTE_B, NOTE_MAX} note_t;
// The ESP32's come in two groups of eight.
#if SOC_LEDC_SUPPORT_HS_MODE
#define LEDC_CHANNELS (SOC_LEDC_CHANNEL_NUM * 2)
#else
#define LEDC_CHANNELS SOC_LEDC_CHANNEL_NUM
#endif

#ifdef __cplusplus
extern "C" {
#endif
// Version 2.
uint32_t ledcSetup(uint8_t channel, uint32_t freq, uint8_t resolution_bits);
void ledcAttachPin(uint8_t pin, uint8_t channel);
void ledcDetachPin(uint8_t pin);
// Version 3.
bool ledcAttach(uint8_t pin, uint32_t freq, uint8_t resolution);
bool ledcAttachChannel(uint8_t pin, uint32_t freq, uint8_t resolution, uint8_t channel);
bool ledcDetach(uint8_t pin);
bool ledcOutputInvert(uint8_t pin, bool out_invert);
bool ledcFade(uint8_t pin, uint32_t start_duty, uint32_t target_duty, int max_fade_time_ms);
bool ledcFadeWithInterrupt(uint8_t pin, uint32_t start_duty, uint32_t target_duty, int max_fade_time_ms, void (*userFunc)(void));
bool ledcWriteChannel(uint8_t channel, uint32_t duty);
// Both: of a channel or a pin.
bool ledcWrite(uint8_t which, uint32_t duty);
uint32_t ledcWriteTone(uint8_t which, uint32_t freq);
uint32_t ledcWriteNote(uint8_t which, note_t note, uint8_t octave);
uint32_t ledcRead(uint8_t which);
uint32_t ledcReadFreq(uint8_t which);
uint32_t ledcChangeFrequency(uint8_t which, uint32_t freq, uint8_t resolution);
void analogWrite(uint8_t pin, int value);
int8_t analogGetChannel(uint8_t pin);
#ifdef __cplusplus
}
void analogWriteResolution(uint8_t bits);
void analogWriteResolution(uint8_t pin, uint8_t bits);
void analogWriteFrequency(uint32_t freq);
void analogWriteFrequency(uint8_t pin, uint32_t freq);
#endif
