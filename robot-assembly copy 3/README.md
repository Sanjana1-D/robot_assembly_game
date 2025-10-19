# Robot Assembly Game

A fun interactive game where you tap to assemble a robot piece by piece!

## Features

- **1000 Tap Goal**: Tap the screen 1000 times to fully assemble the robot
- **Progressive Assembly**: Robot pieces appear as you tap
- **Celebration Sequence**: After 1000 taps:
  - Robot arms wave in celebration
  - "Hello Roboxion" audio plays (with text-to-speech fallback)
  - Colorful particle effects (sparks) appear
  - Congratulations overlay message
- **Fully Responsive**: Works on both mobile and desktop devices
- **Touch Support**: Optimized for mobile touch interactions

## Setup

1. **Audio File**: To enable the "Hello Roboxion" audio, place an MP3 file named `hello_roboxion.mp3` in the `audio/` directory. If no audio file is found, the game will use text-to-speech as a fallback.

2. **Images**: The game uses these images in the `images/` directory:
   - `energy_core.png` - The robot's energy core
   - `metal_robot.png` - The main robot image that gets assembled
   - `base_skeleton.png` - Base skeleton (if used)

## How to Play

1. Open `index.html` in a web browser
2. Tap or click anywhere on the screen to assemble the robot
3. Watch the tap counter in the top-left corner
4. After 1000 taps, enjoy the celebration sequence!

## Technical Details

- Built with HTML5 Canvas for smooth animations
- Uses CSS3 for responsive design and animations
- JavaScript handles game logic, particle effects, and audio
- Mobile-optimized with touch event support
- Progressive enhancement with fallbacks for audio

## Browser Compatibility

- Modern browsers with HTML5 Canvas support
- Mobile browsers with touch support
- Audio support (with text-to-speech fallback)
