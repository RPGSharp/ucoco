// UI domain barrel for the ucoco namespace; getter descriptors preserve lazy binding.

import { CONTROL_EVENT_TOTAL_NUMBER, CONTROL_EVENT_TOUCH_CANCEL, CONTROL_EVENT_TOUCH_DOWN, CONTROL_EVENT_TOUCH_DRAG_ENTER, CONTROL_EVENT_TOUCH_DRAG_EXIT, CONTROL_EVENT_TOUCH_DRAG_INSIDE, CONTROL_EVENT_TOUCH_DRAG_OUTSIDE, CONTROL_EVENT_TOUCH_UP_INSIDE, CONTROL_EVENT_TOUCH_UP_OUTSIDE, CONTROL_EVENT_VALUECHANGED, CONTROL_STATE_DISABLED, CONTROL_STATE_HIGHLIGHTED, CONTROL_STATE_INITIAL, CONTROL_STATE_NORMAL, CONTROL_STATE_SELECTED, Control } from './gui/control-extension/uControl.js'
import { CONTROL_ZOOM_ACTION_TAG, ControlButton } from './gui/control-extension/uControlButton.js'
import { ControlUtils, HSV, RGBA } from './gui/control-extension/uControlUtils.js'
import { Invocation } from './gui/control-extension/uInvocation.js'
import { MenuPassive, Spacer } from './gui/control-extension/uMenuPassive.js'
import { ControlSaturationBrightnessPicker } from './gui/control-extension/uControlSaturationBrightnessPicker.js'
import { ControlHuePicker } from './gui/control-extension/uControlHuePicker.js'
import { ControlColourPicker } from './gui/control-extension/uControlColourPicker.js'
import { ControlSlider, SLIDER_MARGIN_H, SLIDER_MARGIN_V } from './gui/control-extension/uControlSlider.js'
import { ControlSwitch, ControlSwitchSprite } from './gui/control-extension/uControlSwitch.js'
import { AUTOREPEAT_DELTATIME, AUTOREPEAT_INCREASETIME_INCREMENT, CONTROL_STEPPER_LABELCOLOR_DISABLED, CONTROL_STEPPER_LABELCOLOR_ENABLED, CONTROL_STEPPER_LABELFONT, CONTROL_STEPPER_PARTMINUS, CONTROL_STEPPER_PARTNONE, CONTROL_STEPPER_PARTPLUS, ControlStepper } from './gui/control-extension/uControlStepper.js'
import { ControlPotentiometer } from './gui/control-extension/uControlPotentiometer.js'
import { SCROLLVIEW_DIRECTION_BOTH, SCROLLVIEW_DIRECTION_HORIZONTAL, SCROLLVIEW_DIRECTION_NONE, SCROLLVIEW_DIRECTION_VERTICAL, ScrollView, ScrollViewDelegate, convertDistanceFromPointToInch } from './gui/scrollview/uScrollView.js'
import './gui/scrollview/uScrollViewCanvasRenderCmd.js'
import './gui/scrollview/uScrollViewWebGLRenderCmd.js'
import { ArrayForObjectSorting, SortableObject, SortedObject } from './gui/scrollview/uSorting.js'
import { TABLEVIEW_FILL_BOTTOMUP, TABLEVIEW_FILL_TOPDOWN, TableView, TableViewCell, TableViewDataSource, TableViewDelegate } from './gui/scrollview/uTableView.js'
import { EDITBOX_INPUT_FLAG_INITIAL_CAPS_ALL_CHARACTERS, EDITBOX_INPUT_FLAG_INITIAL_CAPS_SENTENCE, EDITBOX_INPUT_FLAG_INITIAL_CAPS_WORD, EDITBOX_INPUT_FLAG_PASSWORD, EDITBOX_INPUT_FLAG_SENSITIVE, EDITBOX_INPUT_MODE_ANY, EDITBOX_INPUT_MODE_DECIMAL, EDITBOX_INPUT_MODE_EMAILADDR, EDITBOX_INPUT_MODE_NUMERIC, EDITBOX_INPUT_MODE_PHONENUMBER, EDITBOX_INPUT_MODE_SINGLELINE, EDITBOX_INPUT_MODE_URL, EditBox, EditBoxDelegate, KEYBOARD_RETURNTYPE_DEFAULT, KEYBOARD_RETURNTYPE_DONE, KEYBOARD_RETURNTYPE_GO, KEYBOARD_RETURNTYPE_SEARCH, KEYBOARD_RETURNTYPE_SEND } from './editbox/uEditBox.js'
import { ProtectedNode } from './bases/base-classes/uProtectedNode.js'
import './bases/base-classes/uProtectedNodeCanvasRenderCmd.js'
import './bases/base-classes/uProtectedNodeWebGLRenderCmd.js'
import { uUI } from './bases/system/CocosGUI.js'
import './bases/base-classes/UIWidget.js'
import './bases/base-classes/UIWidgetRenderCmd.js'
import { Scale9Sprite } from './bases/base-classes/UIScale9Sprite.js'
import './bases/base-classes/UIScale9SpriteCanvasRenderCmd.js'
import './bases/base-classes/UIScale9SpriteWebGLRenderCmd.js'
import './bases/layouts/UILayout.js'
import './bases/layouts/UILayoutCanvasRenderCmd.js'
import './bases/layouts/UILayoutWebGLRenderCmd.js'
import './bases/layouts/UILayoutParameter.js'
import './bases/layouts/UILayoutManager.js'
import './bases/layouts/UIHBox.js'
import './bases/layouts/UIRelativeBox.js'
import './bases/layouts/UIVBox.js'
import './bases/system/UIHelper.js'
import './bases/uiwidgets/UIButton.js'
import './bases/uiwidgets/UICheckBox.js'
import './bases/uiwidgets/UIImageView.js'
import './bases/uiwidgets/UILoadingBar.js'
import './bases/uiwidgets/UISlider.js'
import './bases/uiwidgets/UIText.js'
import './bases/uiwidgets/UITextAtlas.js'
import './bases/uiwidgets/UITextBMFont.js'
import './bases/uiwidgets/UITextField.js'
import './bases/uiwidgets/UIVideoPlayer.js'
import './bases/uiwidgets/UIRichText.js'
import './bases/uiwidgets/UIWebView.js'
import './bases/uiwidgets/scroll-widget/UIScrollViewBar.js'
import './bases/uiwidgets/scroll-widget/UIScrollView.js'
import './bases/uiwidgets/scroll-widget/UIListView.js'
import './bases/uiwidgets/scroll-widget/UIPageView.js'
import './bases/uiwidgets/scroll-widget/UIPageViewIndicator.js'
import './bases/uiwidgets/scroll-widget/UIScrollViewCanvasRenderCmd.js'
import './bases/uiwidgets/scroll-widget/UIScrollViewWebGLRenderCmd.js'
import './bases/layouts/UILayoutComponent.js'

export { AUTOREPEAT_DELTATIME, AUTOREPEAT_INCREASETIME_INCREMENT, ArrayForObjectSorting, CONTROL_EVENT_TOTAL_NUMBER, CONTROL_EVENT_TOUCH_CANCEL, CONTROL_EVENT_TOUCH_DOWN, CONTROL_EVENT_TOUCH_DRAG_ENTER, CONTROL_EVENT_TOUCH_DRAG_EXIT, CONTROL_EVENT_TOUCH_DRAG_INSIDE, CONTROL_EVENT_TOUCH_DRAG_OUTSIDE, CONTROL_EVENT_TOUCH_UP_INSIDE, CONTROL_EVENT_TOUCH_UP_OUTSIDE }
export { CONTROL_EVENT_VALUECHANGED, CONTROL_STATE_DISABLED, CONTROL_STATE_HIGHLIGHTED, CONTROL_STATE_INITIAL, CONTROL_STATE_NORMAL, CONTROL_STATE_SELECTED, CONTROL_STEPPER_LABELCOLOR_DISABLED, CONTROL_STEPPER_LABELCOLOR_ENABLED, CONTROL_STEPPER_LABELFONT, CONTROL_STEPPER_PARTMINUS, CONTROL_STEPPER_PARTNONE, CONTROL_STEPPER_PARTPLUS }
export { CONTROL_ZOOM_ACTION_TAG, Control, ControlButton, ControlColourPicker, ControlHuePicker, ControlPotentiometer, ControlSaturationBrightnessPicker, ControlSlider, ControlStepper, ControlSwitch, ControlSwitchSprite, ControlUtils }
export { EDITBOX_INPUT_FLAG_INITIAL_CAPS_ALL_CHARACTERS, EDITBOX_INPUT_FLAG_INITIAL_CAPS_SENTENCE, EDITBOX_INPUT_FLAG_INITIAL_CAPS_WORD, EDITBOX_INPUT_FLAG_PASSWORD, EDITBOX_INPUT_FLAG_SENSITIVE, EDITBOX_INPUT_MODE_ANY, EDITBOX_INPUT_MODE_DECIMAL, EDITBOX_INPUT_MODE_EMAILADDR, EDITBOX_INPUT_MODE_NUMERIC, EDITBOX_INPUT_MODE_PHONENUMBER, EDITBOX_INPUT_MODE_SINGLELINE, EDITBOX_INPUT_MODE_URL }
export { EditBox, EditBoxDelegate, HSV, Invocation, KEYBOARD_RETURNTYPE_DEFAULT, KEYBOARD_RETURNTYPE_DONE, KEYBOARD_RETURNTYPE_GO, KEYBOARD_RETURNTYPE_SEARCH, KEYBOARD_RETURNTYPE_SEND, MenuPassive, ProtectedNode, RGBA }
export { SCROLLVIEW_DIRECTION_BOTH, SCROLLVIEW_DIRECTION_HORIZONTAL, SCROLLVIEW_DIRECTION_NONE, SCROLLVIEW_DIRECTION_VERTICAL, SLIDER_MARGIN_H, SLIDER_MARGIN_V, Scale9Sprite, ScrollView, ScrollViewDelegate, SortableObject, SortedObject, Spacer }
export { TABLEVIEW_FILL_BOTTOMUP, TABLEVIEW_FILL_TOPDOWN, TableView, TableViewCell, TableViewDataSource, TableViewDelegate, uUI, convertDistanceFromPointToInch }

export default {
  get ["AUTOREPEAT_DELTATIME"]() { return AUTOREPEAT_DELTATIME },
  get ["AUTOREPEAT_INCREASETIME_INCREMENT"]() { return AUTOREPEAT_INCREASETIME_INCREMENT },
  get ["ArrayForObjectSorting"]() { return ArrayForObjectSorting },
  get ["CONTROL_EVENT_TOTAL_NUMBER"]() { return CONTROL_EVENT_TOTAL_NUMBER },
  get ["CONTROL_EVENT_TOUCH_CANCEL"]() { return CONTROL_EVENT_TOUCH_CANCEL },
  get ["CONTROL_EVENT_TOUCH_DOWN"]() { return CONTROL_EVENT_TOUCH_DOWN },
  get ["CONTROL_EVENT_TOUCH_DRAG_ENTER"]() { return CONTROL_EVENT_TOUCH_DRAG_ENTER },
  get ["CONTROL_EVENT_TOUCH_DRAG_EXIT"]() { return CONTROL_EVENT_TOUCH_DRAG_EXIT },
  get ["CONTROL_EVENT_TOUCH_DRAG_INSIDE"]() { return CONTROL_EVENT_TOUCH_DRAG_INSIDE },
  get ["CONTROL_EVENT_TOUCH_DRAG_OUTSIDE"]() { return CONTROL_EVENT_TOUCH_DRAG_OUTSIDE },
  get ["CONTROL_EVENT_TOUCH_UP_INSIDE"]() { return CONTROL_EVENT_TOUCH_UP_INSIDE },
  get ["CONTROL_EVENT_TOUCH_UP_OUTSIDE"]() { return CONTROL_EVENT_TOUCH_UP_OUTSIDE },
  get ["CONTROL_EVENT_VALUECHANGED"]() { return CONTROL_EVENT_VALUECHANGED },
  get ["CONTROL_STATE_DISABLED"]() { return CONTROL_STATE_DISABLED },
  get ["CONTROL_STATE_HIGHLIGHTED"]() { return CONTROL_STATE_HIGHLIGHTED },
  get ["CONTROL_STATE_INITIAL"]() { return CONTROL_STATE_INITIAL },
  get ["CONTROL_STATE_NORMAL"]() { return CONTROL_STATE_NORMAL },
  get ["CONTROL_STATE_SELECTED"]() { return CONTROL_STATE_SELECTED },
  get ["CONTROL_STEPPER_LABELCOLOR_DISABLED"]() { return CONTROL_STEPPER_LABELCOLOR_DISABLED },
  get ["CONTROL_STEPPER_LABELCOLOR_ENABLED"]() { return CONTROL_STEPPER_LABELCOLOR_ENABLED },
  get ["CONTROL_STEPPER_LABELFONT"]() { return CONTROL_STEPPER_LABELFONT },
  get ["CONTROL_STEPPER_PARTMINUS"]() { return CONTROL_STEPPER_PARTMINUS },
  get ["CONTROL_STEPPER_PARTNONE"]() { return CONTROL_STEPPER_PARTNONE },
  get ["CONTROL_STEPPER_PARTPLUS"]() { return CONTROL_STEPPER_PARTPLUS },
  get ["CONTROL_ZOOM_ACTION_TAG"]() { return CONTROL_ZOOM_ACTION_TAG },
  get ["Control"]() { return Control },
  get ["ControlButton"]() { return ControlButton },
  get ["ControlColourPicker"]() { return ControlColourPicker },
  get ["ControlHuePicker"]() { return ControlHuePicker },
  get ["ControlPotentiometer"]() { return ControlPotentiometer },
  get ["ControlSaturationBrightnessPicker"]() { return ControlSaturationBrightnessPicker },
  get ["ControlSlider"]() { return ControlSlider },
  get ["ControlStepper"]() { return ControlStepper },
  get ["ControlSwitch"]() { return ControlSwitch },
  get ["ControlSwitchSprite"]() { return ControlSwitchSprite },
  get ["ControlUtils"]() { return ControlUtils },
  get ["EDITBOX_INPUT_FLAG_INITIAL_CAPS_ALL_CHARACTERS"]() { return EDITBOX_INPUT_FLAG_INITIAL_CAPS_ALL_CHARACTERS },
  get ["EDITBOX_INPUT_FLAG_INITIAL_CAPS_SENTENCE"]() { return EDITBOX_INPUT_FLAG_INITIAL_CAPS_SENTENCE },
  get ["EDITBOX_INPUT_FLAG_INITIAL_CAPS_WORD"]() { return EDITBOX_INPUT_FLAG_INITIAL_CAPS_WORD },
  get ["EDITBOX_INPUT_FLAG_PASSWORD"]() { return EDITBOX_INPUT_FLAG_PASSWORD },
  get ["EDITBOX_INPUT_FLAG_SENSITIVE"]() { return EDITBOX_INPUT_FLAG_SENSITIVE },
  get ["EDITBOX_INPUT_MODE_ANY"]() { return EDITBOX_INPUT_MODE_ANY },
  get ["EDITBOX_INPUT_MODE_DECIMAL"]() { return EDITBOX_INPUT_MODE_DECIMAL },
  get ["EDITBOX_INPUT_MODE_EMAILADDR"]() { return EDITBOX_INPUT_MODE_EMAILADDR },
  get ["EDITBOX_INPUT_MODE_NUMERIC"]() { return EDITBOX_INPUT_MODE_NUMERIC },
  get ["EDITBOX_INPUT_MODE_PHONENUMBER"]() { return EDITBOX_INPUT_MODE_PHONENUMBER },
  get ["EDITBOX_INPUT_MODE_SINGLELINE"]() { return EDITBOX_INPUT_MODE_SINGLELINE },
  get ["EDITBOX_INPUT_MODE_URL"]() { return EDITBOX_INPUT_MODE_URL },
  get ["EditBox"]() { return EditBox },
  get ["EditBoxDelegate"]() { return EditBoxDelegate },
  get ["HSV"]() { return HSV },
  get ["Invocation"]() { return Invocation },
  get ["KEYBOARD_RETURNTYPE_DEFAULT"]() { return KEYBOARD_RETURNTYPE_DEFAULT },
  get ["KEYBOARD_RETURNTYPE_DONE"]() { return KEYBOARD_RETURNTYPE_DONE },
  get ["KEYBOARD_RETURNTYPE_GO"]() { return KEYBOARD_RETURNTYPE_GO },
  get ["KEYBOARD_RETURNTYPE_SEARCH"]() { return KEYBOARD_RETURNTYPE_SEARCH },
  get ["KEYBOARD_RETURNTYPE_SEND"]() { return KEYBOARD_RETURNTYPE_SEND },
  get ["MenuPassive"]() { return MenuPassive },
  get ["ProtectedNode"]() { return ProtectedNode },
  get ["RGBA"]() { return RGBA },
  get ["SCROLLVIEW_DIRECTION_BOTH"]() { return SCROLLVIEW_DIRECTION_BOTH },
  get ["SCROLLVIEW_DIRECTION_HORIZONTAL"]() { return SCROLLVIEW_DIRECTION_HORIZONTAL },
  get ["SCROLLVIEW_DIRECTION_NONE"]() { return SCROLLVIEW_DIRECTION_NONE },
  get ["SCROLLVIEW_DIRECTION_VERTICAL"]() { return SCROLLVIEW_DIRECTION_VERTICAL },
  get ["SLIDER_MARGIN_H"]() { return SLIDER_MARGIN_H },
  get ["SLIDER_MARGIN_V"]() { return SLIDER_MARGIN_V },
  get ["Scale9Sprite"]() { return Scale9Sprite },
  get ["ScrollView"]() { return ScrollView },
  get ["ScrollViewDelegate"]() { return ScrollViewDelegate },
  get ["SortableObject"]() { return SortableObject },
  get ["SortedObject"]() { return SortedObject },
  get ["Spacer"]() { return Spacer },
  get ["TABLEVIEW_FILL_BOTTOMUP"]() { return TABLEVIEW_FILL_BOTTOMUP },
  get ["TABLEVIEW_FILL_TOPDOWN"]() { return TABLEVIEW_FILL_TOPDOWN },
  get ["TableView"]() { return TableView },
  get ["TableViewCell"]() { return TableViewCell },
  get ["TableViewDataSource"]() { return TableViewDataSource },
  get ["TableViewDelegate"]() { return TableViewDelegate },
  get ["uUI"]() { return uUI },
  get ["convertDistanceFromPointToInch"]() { return convertDistanceFromPointToInch },
}
