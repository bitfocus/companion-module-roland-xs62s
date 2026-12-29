# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Hostnames can be used as the address.

### Changed

- Moved to the current Companion module API.

### Fixed

- Input scaling for RGB IN 6, and the color space and signal type of HDMI Out 3, can be set. They used to change HDMI IN 6 and HDMI Out 2. **Check buttons made for these**, as they still point to the wrong connector.
- Several actions on one button are sent one at a time, as the switcher expects.
- Commands that the switcher refuses are shown in the log.

## [1.0.3]

- Last release for Companion 2.
