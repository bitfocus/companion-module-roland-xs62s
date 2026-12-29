// Protocol: XS-62S owner's manual, "LAN/RS-232 Command Reference"

const INPUTS = [
	'SDI IN 1',
	'SDI IN 2',
	'SDI IN 3',
	'SDI IN 4',
	'HDMI IN 5',
	'HDMI/Analog In 6',
	'Still/BKG In 7',
	'Still/BKG In 8',
]
const BUSES = ['Program', 'Preset/Preview', 'Aux']
const AUDIO_INPUTS = [
	'Audio In 1',
	'Audio In 2',
	'Audio In 3',
	'Audio In 4',
	'Audio In 5/6',
	'SDI In 1',
	'SDI In 2',
	'SDI In 3',
	'SDI In 4',
	'HDMI In 5',
	'HDMI In 6',
]
const SCALED_INPUTS = ['HDMI IN 5', 'HDMI IN 6', 'RGB IN 6']
const HDMI_OUTPUTS = ['HDMI Out 1', 'HDMI Out 2', 'HDMI Out 3']
const RGB_EDID = ['Internal', 'SVGA', 'XGA', 'WXGA', 'FWXGA', 'SXGA', 'SXGA+', 'UXGA', 'WUXGA']
const HDMI_EDID = [...RGB_EDID, '720p', '1080i', '1080p']
const RESOLUTIONS = ['480p, 576p', '720p', '1080p', 'SVGA', 'XGA', 'WXGA', 'SXGA', 'FWXGA', 'SXGA+', 'UXGA', 'WUXGA']
const SCALING = ['Full', 'Letterbox', 'Crop', 'Dot by Dot', 'Manual']
const OFF_ON = ['Off', 'On']
const OFF_PVW_PGM = ['Off', 'PVW On', 'PGM On']

const toChoices = (labels, first = 0) => labels.map((label, i) => ({ id: String(i + first), label }))
const dropdown = (id, label, labels, first) => {
	const choices = toChoices(labels, first)
	return { type: 'dropdown', id, label, default: choices[0].id, choices }
}
const numbered = (label, count) => Array.from({ length: count }, (_, i) => `${label} ${i + 1}`)
const number = (id, label, min, max, initial = 0, description) => ({
	type: 'number',
	id,
	label,
	default: initial,
	min,
	max,
	description,
})

const source = dropdown('source', 'Source', INPUTS)
const value = (labels) => dropdown('value', 'Value', labels)
const audioInput = dropdown('audioinput', 'Audio Input', AUDIO_INPUTS)
const volume = number('value', 'Level', -801, 100, 0, 'In steps of 0.1 dB: 100 is +10 dB, -800 is -80 dB, -801 is off')

export function getActions(instance) {
	/** The command is sent with the values of the options, in this order */
	const action = (name, command, ...options) => ({
		name,
		options,
		callback: ({ options: values }) => {
			const parameters = options.map(({ id }) => values[id]).join()
			instance.device?.send(parameters ? `${command}:${parameters}` : command)
		},
	})

	return {
		select_pgm: action('Select channel for PGM / 1', 'PGM', source),
		select_pvw: action('Select channel for PVW / 2', 'PST', source),
		select_aux: action('Select channel for AUX / 3', 'AUX', source),
		select_transition_effect: action(
			'Select transition effect',
			'TRS',
			dropdown('transitioneffect', 'Transition Effect', ['Mix', 'Mix (same as 0)', 'Wipe']),
		),
		set_transition_time: action(
			'Set Video Transition Time',
			'TIM',
			number('transitiontime', 'Time', 0, 40, 1, 'In steps of 0.1 second: 40 is 4 seconds'),
		),
		cut: action('Press the [CUT] button', 'CUT'),
		take: action('Press the [TAKE] button', 'TAK'),
		pinp_onoff: action('Set the [PinP] button on/off', 'PPS', value(OFF_PVW_PGM)),
		split_onoff: action('Set [Split] on/off', 'SPS', value(OFF_PVW_PGM)),
		dsk_onoff: action('Set DSK on/off', 'DSK', value(OFF_ON)),
		dsk_composited_onoff: action('Preview the DSK composited result in the multi-view monitor', 'DVW', value(OFF_ON)),
		automixing_onoff: action('Set the [AUTO MIXING] button on/off', 'ATM', value(OFF_ON)),
		freeze_onoff: action('Set the [FREEZE] button on/off', 'FRZ', value(OFF_ON)),
		set_edid_hdmi: action(
			'Set the EDID for HDMI Inputs',
			'EDD',
			dropdown('input', 'Input', SCALED_INPUTS.slice(0, 2)),
			dropdown('resolution', 'Resolution', HDMI_EDID),
		),
		set_edid_rgb: action(
			'Set the EDID for RGB Input',
			'EDD',
			dropdown('input', 'Input', SCALED_INPUTS.slice(2), 2),
			dropdown('resolution', 'Resolution', RGB_EDID),
		),
		inputscaletype: action(
			'Set the input scaling type',
			'VIA',
			dropdown('input', 'Input', SCALED_INPUTS),
			dropdown('type', 'Type', SCALING),
		),
		scalarout_resolution: action('Set the Scaler Output Resolution', 'VOR', value(RESOLUTIONS)),
		scalarout_type: action('Set the Scaler Output Type', 'VOA', value(SCALING)),
		hdmioutput_colorspace: action(
			'Set the HDMI Output color space',
			'VOC',
			dropdown('output', 'Output', HDMI_OUTPUTS),
			dropdown('colorspace', 'Color space', ['YCC', 'RGB LMT', 'RGB Full']),
		),
		hdmioutput_signaltype: action(
			'Set the HDMI Output signal type',
			'VOD',
			dropdown('output', 'Output', HDMI_OUTPUTS),
			dropdown('type', 'Type', ['DVI-D', 'HDMI']),
		),
		pinp_position: action(
			'Adjust display position of inset screen assigned to the [PinP]',
			'PIP',
			number('horizontal', 'Horizontal Position', -450, 450),
			number('vertical', 'Vertical Position', -400, 400),
		),
		split_position: action(
			'During split composition, adjust the display position of the video',
			'SPT',
			number('value1', 'Position 1', -250, 250),
			number('value2', 'Position 2', -250, 250),
		),
		dsk_selectsource: action('During DSK composition, set the channel of the overlaid logo or image', 'DSS', source),
		dsk_keylevel: action(
			'Adjust the key level (amount of extraction) for DSK composition',
			'KYL',
			number('level', 'Level', 0, 255, 255),
		),
		dsk_keygain: action(
			'Adjust the key gain (semi-transmissive region) for DSK composition',
			'KYG',
			number('level', 'Gain', 0, 255, 255),
		),
		select_channel6input: action(
			'Select input connector for Channel 6',
			'IPS',
			dropdown('inputconnector', 'Input Connector', ['HDMI', 'RGB/Component']),
		),
		select_output_video: action('Assign the bus for the video output connector', 'VOS', dropdown('bus', 'Bus', BUSES)),
		adjust_inputaudio_pgm: action('Adjust input volume level for PGM bus audio', 'IL1', audioInput, volume),
		adjust_inputaudio_pvw: action('Adjust input volume level for PVW bus audio', 'IL2', audioInput, volume),
		adjust_outputaudio_master: action('Adjust output volume level for master out', 'OL1', volume),
		adjust_outputaudio_pvw: action('Adjust output volume level for PVW audio', 'OL2', volume),
		adjust_outputaudio_aux: action('Adjust output volume level for Aux audio', 'OL3', volume),
		adjust_inputaudio_delay: action(
			'Adjust delay time of input audio',
			'ADT',
			dropdown('audioinput', 'Audio Input', AUDIO_INPUTS.slice(0, 5)),
			number('value', 'Delay', 0, 120, 0, 'In steps of 0.1 frame: 120 is 12 frames'),
		),
		select_output_audio: action(
			'Assign the bus for an audio output connector',
			'AOS',
			dropdown('audiooutputconnector', 'Audio Output Connector', ['Audio Out XLR', 'Audio Out RCA', 'Phones']),
			dropdown('bus', 'Bus', BUSES),
		),
		hdcp: action('Set HDCP On/Off', 'HCP', dropdown('hdcpsetting', 'HDCP Setting', OFF_ON)),
		preset: action('Call up Preset Memory', 'MEM', dropdown('preset', 'Preset', numbered('Preset', 8))),
		gpo_output: action(
			'Set GPO Output On/Off',
			'GPO',
			dropdown('gponumber', 'GPO Number', numbered('GPO', 4)),
			dropdown('value', 'On/Off', OFF_ON),
		),
		video_operationmode: action(
			'Set Video Transition Operation Mode',
			'MOD',
			dropdown('mode', 'Mode', ['PGM-PST', 'Dissolve', 'Matrix']),
		),
		cameracontrol: action(
			'Camera Control',
			'CAM',
			dropdown('camera', 'Camera ID', numbered('Camera', 7)),
			dropdown('memory', 'Memory', numbered('Memory', 8)),
		),
	}
}
