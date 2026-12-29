# Roland XS-62S

Controls the XS-62S video switcher over the network (TCP port 8023).

## Configuration

- **Address**: the IP address or hostname of the switcher. You can find it in the menu under LAN CONTROL, INFORMATION.

## Actions

- **Switching**: select the channel for PGM, PVW and AUX, cut, take, auto mixing, freeze, transition effect and time, operation mode
- **Compositions**: PinP, split and DSK on/off, positions, DSK source, key level and gain
- **Video setup**: EDID, input scaling, scaler output, HDMI color space and signal type, input 6 connector, output bus, HDCP
- **Audio**: input and output levels, input delay, output bus
- **System**: preset memory, GPO outputs, camera memories

Not every command works in each operation mode. PVW, CUT and TAKE are for the mode PGM-PST. PinP, split and DSK don't work in the mode MATRIX. If the switcher refuses a command, the reason is shown in the log.
