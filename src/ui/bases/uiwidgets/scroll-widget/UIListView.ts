import { log } from '../../../../components/uDebugger.js'
import { assert } from '../../../../RuntimeState.js'
import { p } from '../../../../core/cocoa/uGeometry.js'
import { pLength } from '../../../../core/support/uPointExtension.js'
import { pSub } from '../../../../core/support/uPointExtension.js'
import { pMult } from '../../../../core/support/uPointExtension.js'
import { uUI } from '../../system/CocosGUI.js'
import { size } from '../../../../core/cocoa/uGeometry.js'
/**
 * The list view control of Cocos UI.
 * @class * @extends uUI.ScrollView
 * @example
 * var listView = new uUI.ListView();
 * // set list view ex direction
 * listView.setDirection(uUI.ScrollView.DIR_VERTICAL);
 * listView.setTouchEnabled(true);
 * listView.setBounceEnabled(true);
 * listView.setBackGroundImage("res/cocosui/green_edit.png");
 * listView.setBackGroundImageScale9Enabled(true);
 * listView.setContentSize(size(240, 130));
 * this.addChild(listView);
 */
uUI.ListView = uUI.ScrollView.extend(/** @lends uUI.ListView# */{
    _model: null,
    _items: null,
    _gravity: null,
    _itemsMargin: 0,

    _curSelectedIndex: 0,
    _refreshViewDirty: true,

    _listViewEventListener: null,
    _listViewEventSelector: null,
    _ccListViewEventCallback: null,
    _magneticAllowedOutOfBoundary: true,
    _magneticType: 0,
    _className: "ListView",

    /**
     * allocates and initializes a UIListView.
     * Constructor of uUI.ListView, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @example
     * // example
     * var aListView = new uUI.ListView();
     */
    ctor: function () {
        this._items = [];
        uUI.ScrollView.prototype.ctor.call(this);
        this._gravity = uUI.ListView.GRAVITY_CENTER_VERTICAL;
        this.setTouchEnabled(true);
        this.setDirection(uUI.ScrollView.DIR_VERTICAL);
    },

    /**
     * Sets a item model for ListView. A model will be cloned for adding default item.
     * @param model - */
    setItemModel: function (model: any) {
        if (!model) {
            log("Can't set a null to item model!");
            return;
        }

        this._model = model;
    },

    _handleReleaseLogic: function (touch: any) {
        uUI.ScrollView.prototype._handleReleaseLogic.call(this, touch);

        if (!this._autoScrolling) {
            this._startMagneticScroll();
        }
    },

    _onItemListChanged: function () {
        this._outOfBoundaryAmountDirty = true;
    },

    _updateInnerContainerSize: function () {
        var i: any, locItems = this._items, length: any;
        switch (this.direction) {
            case uUI.ScrollView.DIR_VERTICAL:
                length = locItems.length;
                var totalHeight = (length - 1) * this._itemsMargin;
                for (i = 0; i < length; i++) {
                    totalHeight += locItems[i].getContentSize().height;
                }
                this.setInnerContainerSize(size(this._contentSize.width, totalHeight));
                break;
            case uUI.ScrollView.DIR_HORIZONTAL:
                length = locItems.length;
                var totalWidth = (length - 1) * this._itemsMargin;
                for (i = 0; i < length; i++) {
                    totalWidth += locItems[i].getContentSize().width;
                }
                this.setInnerContainerSize(size(totalWidth, this._contentSize.height));
                break;
            default:
                break;
        }
    },

    _remedyLayoutParameter: function (item: any) {
        assert(null != item, "ListView Item can't be nil!");

        var linearLayoutParameter = item.getLayoutParameter(uUI.LayoutParameter.LINEAR);
        var isLayoutParameterExists = true;
        if (!linearLayoutParameter) {
            linearLayoutParameter = new uUI.LinearLayoutParameter();
            isLayoutParameterExists = false;
        }
        var itemIndex = this.getIndex(item);
        switch (this.direction) {
            case uUI.ScrollView.DIR_VERTICAL:
                this._remedyVerticalLayoutParameter(linearLayoutParameter, itemIndex);
                break;
            case uUI.ScrollView.DIR_HORIZONTAL:
                this._remedyHorizontalLayoutParameter(linearLayoutParameter, itemIndex);
                break;
            default:
                break;
        }
        if (!isLayoutParameterExists)
            item.setLayoutParameter(linearLayoutParameter);
    },

    //@since v3.3
    _remedyVerticalLayoutParameter: function (layoutParameter: any, itemIndex: any) {
        assert(null != layoutParameter, "Layout parameter can't be nil!");

        switch (this._gravity) {
            case uUI.ListView.GRAVITY_LEFT:
                layoutParameter.setGravity(uUI.LinearLayoutParameter.LEFT);
                break;
            case uUI.ListView.GRAVITY_RIGHT:
                layoutParameter.setGravity(uUI.LinearLayoutParameter.RIGHT);
                break;
            case uUI.ListView.GRAVITY_CENTER_HORIZONTAL:
                layoutParameter.setGravity(uUI.LinearLayoutParameter.CENTER_HORIZONTAL);
                break;
            default:
                break;
        }
        if (0 === itemIndex)
            layoutParameter.setMargin(uUI.MarginZero());
        else
            layoutParameter.setMargin(new uUI.Margin(0.0, this._itemsMargin, 0.0, 0.0));
    },

    //@since v3.3
    _remedyHorizontalLayoutParameter: function (layoutParameter: any, itemIndex: any) {
        assert(null != layoutParameter, "Layout parameter can't be nil!");

        switch (this._gravity) {
            case uUI.ListView.GRAVITY_TOP:
                layoutParameter.setGravity(uUI.LinearLayoutParameter.TOP);
                break;
            case uUI.ListView.GRAVITY_BOTTOM:
                layoutParameter.setGravity(uUI.LinearLayoutParameter.BOTTOM);
                break;
            case uUI.ListView.GRAVITY_CENTER_VERTICAL:
                layoutParameter.setGravity(uUI.LinearLayoutParameter.CENTER_VERTICAL);
                break;
            default:
                break;
        }
        if (0 === itemIndex)
            layoutParameter.setMargin(uUI.MarginZero());
        else
            layoutParameter.setMargin(new uUI.Margin(this._itemsMargin, 0.0, 0.0, 0.0));
    },

    /**
     * Push back a default item(create by a cloned model) into ListView.
     */
    pushBackDefaultItem: function () {
        if (this._model == null)
            return;
        var newItem = this._model.clone();
        this._remedyLayoutParameter(newItem);
        this.addChild(newItem);
        this._refreshViewDirty = true;
    },

    /**
     * Insert a default item(create by a cloned model) into ListView.
     * @param index - */
    insertDefaultItem: function (index: any) {
        if (this._model == null)
            return;
        var newItem = this._model.clone();
        this._items.splice(index, 0, newItem);
        uUI.ScrollView.prototype.addChild.call(this, newItem);
        this._remedyLayoutParameter(newItem);

        this._refreshViewDirty = true;
    },

    /**
     * Push back custom item into ListView.
     * @param item - */
    pushBackCustomItem: function (item: any) {
        this._remedyLayoutParameter(item);
        this.addChild(item);
        this._refreshViewDirty = true;
    },

    /**
     * add child to ListView
     * @override
     * @param widget - * @param {Number} [zOrder]
     * @param {Number|String} [tag]  tag or name
     */
    addChild: function (widget: any, zOrder: any, tag: any) {
        if (widget) {
            zOrder = zOrder || widget.getLocalZOrder();
            tag = tag || widget.getName();
            uUI.ScrollView.prototype.addChild.call(this, widget, zOrder, tag);
            if (widget instanceof uUI.Widget) {
                this._items.push(widget);
                this._onItemListChanged();
            }
        }
    },

    /**
     * remove child from ListView
     * @override
     * @param widget - * @param {Boolean} [cleanup=true]
     */
    removeChild: function (widget: any, cleanup: any) {
        if (widget) {
            var index = this._items.indexOf(widget);
            if (index > -1)
                this._items.splice(index, 1);

            this._onItemListChanged();

            uUI.ScrollView.prototype.removeChild.call(this, widget, cleanup);
        }
    },

    /**
     * Removes all children from uUI.ListView.
     */
    removeAllChildren: function () {
        this.removeAllChildrenWithCleanup(true);
    },

    /**
     * Removes all children from uUI.ListView and do a cleanup all running actions depending on the cleanup parameter.
     * @param cleanup - */
    removeAllChildrenWithCleanup: function (cleanup: any) {
        uUI.ScrollView.prototype.removeAllChildrenWithCleanup.call(this, cleanup);
        this._items = [];

        this._onItemListChanged();
    },

    /**
     * Push back custom item into uUI.ListView.
     * @param item - * @param index - */
    insertCustomItem: function (item: any, index: any) {
        this._items.splice(index, 0, item);

        this._onItemListChanged();
        uUI.ScrollView.prototype.addChild.call(this, item);
        this._remedyLayoutParameter(item);
        this._refreshViewDirty = true;
    },

    /**
     * Removes a item whose index is same as the parameter.
     * @param index - */
    removeItem: function (index: any) {
        var item = this.getItem(index);
        if (item == null)
            return;
        this.removeChild(item, true);
        this._refreshViewDirty = true;
    },

    /**
     * Removes the last item of uUI.ListView.
     */
    removeLastItem: function () {
        this.removeItem(this._items.length - 1);
    },

    /**
     * Removes all items from uUI.ListView.
     */
    removeAllItems: function () {
        this.removeAllChildren();
    },

    /**
     * Returns a item whose index is same as the parameter.
     * @param index - * @returns {uUI.Widget}
     */
    getItem: function (index: any) {
        if (index < 0 || index >= this._items.length)
            return null;
        return this._items[index];
    },

    /**
     * Returns the item container.
     * @returns {Array}
     */
    getItems: function () {
        return this._items;
    },

    /**
     * Returns the index of item.
     * @param item - the item which need to be checked.
     * @returns {Number} the index of item.
     */
    getIndex: function (item: any) {
        if (item == null)
            return -1;
        return this._items.indexOf(item);
    },

    /**
     * Changes the gravity of ListView.
     * @param gravity - */
    setGravity: function (gravity: any) {
        if (this._gravity === gravity)
            return;
        this._gravity = gravity;
        this._refreshViewDirty = true;
    },

    /**
     * Set magnetic type of ListView.
     * @param magneticType - */
    setMagneticType: function (magneticType: any) {
        this._magneticType = magneticType;
        this._onItemListChanged();
        this._startMagneticScroll();
    },

    /**
     * Get magnetic type of ListView.
     * @returns {number}
     */
    getMagneticType: function () {
        return this._magneticType;
    },

    /**
     * Set magnetic allowed out of boundary.
     * @param magneticAllowedOutOfBoundary - */
    setMagneticAllowedOutOfBoundary: function (magneticAllowedOutOfBoundary: any) {
        this._magneticAllowedOutOfBoundary = magneticAllowedOutOfBoundary;
    },

    /**
     * Query whether the magnetic out of boundary is allowed.
     * @returns {boolean}
     */
    getMagneticAllowedOutOfBoundary: function () {
        return this._magneticAllowedOutOfBoundary;
    },

    /**
     * Changes the margin between each item.
     * @param margin - */
    setItemsMargin: function (margin: any) {
        if (this._itemsMargin === margin)
            return;
        this._itemsMargin = margin;
        this._refreshViewDirty = true;
    },

    /**
     * Returns the margin between each item.
     * @returns {Number}
     */
    getItemsMargin: function () {
        return this._itemsMargin;
    },

    /**
     * Changes scroll direction of uUI.ListView.
     * @param dir - */
    setDirection: function (dir: any) {
        switch (dir) {
            case uUI.ScrollView.DIR_VERTICAL:
                this.setLayoutType(uUI.Layout.LINEAR_VERTICAL);
                break;
            case uUI.ScrollView.DIR_HORIZONTAL:
                this.setLayoutType(uUI.Layout.LINEAR_HORIZONTAL);
                break;
            case uUI.ScrollView.DIR_BOTH:
                return;
            default:
                return;
                break;
        }
        uUI.ScrollView.prototype.setDirection.call(this, dir);
    },

    _getHowMuchOutOfBoundary: function (addition: any) {
        if (addition === undefined)
            addition = p(0, 0);

        if (!this._magneticAllowedOutOfBoundary || this._items.length === 0) {
            return uUI.ScrollView.prototype._getHowMuchOutOfBoundary.call(this, addition);
        }
        else if (this._magneticType === uUI.ListView.MAGNETIC_NONE || this._magneticType === uUI.ListView.MAGNETIC_BOTH_END) {
            return uUI.ScrollView.prototype._getHowMuchOutOfBoundary.call(this, addition);
        }
        else if (addition.x === 0 && addition.y === 0 && !this._outOfBoundaryAmountDirty) {
            return this._outOfBoundaryAmount;
        }

        // If it is allowed to be out of boundary by magnetic, adjust the boundaries according to the magnetic type.
        var leftBoundary = this._leftBoundary;
        var rightBoundary = this._rightBoundary;
        var topBoundary = this._topBoundary;
        var bottomBoundary = this._bottomBoundary;

        var lastItemIndex = this._items.length - 1;
        var contentSize = this.getContentSize();
        var firstItemAdjustment = p(0, 0);
        var lastItemAdjustment = p(0, 0);

        switch (this._magneticType) {
            case  uUI.ListView.MAGNETIC_CENTER:
                firstItemAdjustment.x = (contentSize.width - this._items[0].width) / 2;
                firstItemAdjustment.y = (contentSize.height - this._items[0].height) / 2;

                lastItemAdjustment.x = (contentSize.width - this._items[lastItemIndex].width) / 2;
                lastItemAdjustment.y = (contentSize.height - this._items[lastItemIndex].height) / 2;

                break;
            case uUI.ListView.MAGNETIC_LEFT:
            case uUI.ListView.MAGNETIC_TOP:
                lastItemAdjustment.x = contentSize.width - this._items[lastItemIndex].width;
                lastItemAdjustment.y = contentSize.height - this._items[lastItemIndex].height;
                break;
            case uUI.ListView.MAGNETIC_RIGHT:
            case uUI.ListView.MAGNETIC_BOTTOM:
                firstItemAdjustment.x = contentSize.width - this._items[0].width;
                firstItemAdjustment.y = contentSize.height - this._items[0].height;
                break;
        }

        leftBoundary += firstItemAdjustment.x;
        rightBoundary -= lastItemAdjustment.x;
        topBoundary -= firstItemAdjustment.y;
        bottomBoundary += lastItemAdjustment.y;


        // Calculate the actual amount
        var outOfBoundaryAmount = p(0, 0);

        if (this._innerContainer.getLeftBoundary() + addition.x > leftBoundary) {
            outOfBoundaryAmount.x = leftBoundary - (this._innerContainer.getLeftBoundary() + addition.x);
        }
        else if (this._innerContainer.getRightBoundary() + addition.x < rightBoundary) {
            outOfBoundaryAmount.x = rightBoundary - (this._innerContainer.getRightBoundary() + addition.x);
        }

        if (this._innerContainer.getTopBoundary() + addition.y < topBoundary) {
            outOfBoundaryAmount.y = topBoundary - (this._innerContainer.getTopBoundary() + addition.y);
        }
        else if (this._innerContainer.getBottomBoundary() + addition.y > bottomBoundary) {
            outOfBoundaryAmount.y = bottomBoundary - (this._innerContainer.getBottomBoundary() + addition.y);
        }

        if (addition.x === 0 && addition.y === 0) {
            this._outOfBoundaryAmount = outOfBoundaryAmount;
            this._outOfBoundaryAmountDirty = false;
        }
        return outOfBoundaryAmount;
    },

    _calculateItemPositionWithAnchor: function (item: any, itemAnchorPoint: any) {
        var origin = p(item.getLeftBoundary(), item.getBottomBoundary());
        var size = item.getContentSize();

        return p(origin.x + size.width * itemAnchorPoint.x, origin.y + size.height * itemAnchorPoint.y);
    },

    _findClosestItem: function (targetPosition: any, items: any, itemAnchorPoint: any, firstIndex: any, distanceFromFirst: any, lastIndex: any, distanceFromLast: any) {
        assert(firstIndex >= 0 && lastIndex < items.length && firstIndex <= lastIndex, "");
        if (firstIndex === lastIndex) {
            return items[firstIndex];
        }
        if (lastIndex - firstIndex === 1) {
            if (distanceFromFirst <= distanceFromLast) {
                return items[firstIndex];
            }
            else {
                return items[lastIndex];
            }
        }

        // Binary search
        var midIndex = Math.floor((firstIndex + lastIndex) / 2);
        var itemPosition = this._calculateItemPositionWithAnchor(items[midIndex], itemAnchorPoint);
        var distanceFromMid = pLength(pSub(targetPosition, itemPosition));

        if (distanceFromFirst <= distanceFromLast) {
            // Left half
            return this._findClosestItem(targetPosition, items, itemAnchorPoint, firstIndex, distanceFromFirst, midIndex, distanceFromMid);
        }
        else {
            // Right half
            return this._findClosestItem(targetPosition, items, itemAnchorPoint, midIndex, distanceFromMid, lastIndex, distanceFromLast);
        }
    },

    /**
     * Query the closest item to a specific position in inner container.
     *
     * @param targetPosition - Specifies the target position in inner container's coordinates.
     * @param itemAnchorPoint - Specifies an anchor point of each item for position to calculate distance.
     * @returns {?uUI.Widget} A item instance if list view is not empty. Otherwise, returns null.
     */
    getClosestItemToPosition: function (targetPosition: any, itemAnchorPoint: any) {
        if (this._items.length === 0) {
            return null;
        }

        // Find the closest item through binary search
        var firstIndex = 0;
        var firstPosition = this._calculateItemPositionWithAnchor(this._items[firstIndex], itemAnchorPoint);
        var distanceFromFirst = pLength(pSub(targetPosition, firstPosition));

        var lastIndex = this._items.length - 1;
        var lastPosition = this._calculateItemPositionWithAnchor(this._items[lastIndex], itemAnchorPoint);
        var distanceFromLast = pLength(pSub(targetPosition, lastPosition));

        return this._findClosestItem(targetPosition, this._items, itemAnchorPoint, firstIndex, distanceFromFirst, lastIndex, distanceFromLast);
    },

    /**
     * Query the closest item to a specific position in current view.<br/>
     * For instance, to find the item in the center of view, call 'getClosestItemToPositionInCurrentView(p(0.5, 0.5), p(0.5, 0.5))'.
     *
     * @param positionRatioInView - Specifies the target position with ratio in list view's content size.
     * @param itemAnchorPoint - Specifies an anchor point of each item for position to calculate distance.
     * @returns {?uUI.Widget} A item instance if list view is not empty. Otherwise, returns null.
     */

    getClosestItemToPositionInCurrentView: function (positionRatioInView: any, itemAnchorPoint: any) {
        // Calculate the target position
        var contentSize = this.getContentSize();
        var targetPosition = pMult(this._innerContainer.getPosition(), -1);
        targetPosition.x += contentSize.width * positionRatioInView.x;
        targetPosition.y += contentSize.height * positionRatioInView.y;

        return this.getClosestItemToPosition(targetPosition, itemAnchorPoint);
    },

    /**
     * Query the center item
     * @returns {?uUI.Widget} A item instance.
     */
    getCenterItemInCurrentView: function () {
        return this.getClosestItemToPositionInCurrentView(p(0.5, 0.5), p(0.5, 0.5));
    },

    /**
     * Query the leftmost item in horizontal list
     * @returns {?uUI.Widget} A item instance.
     */
    getLeftmostItemInCurrentView: function () {
        if (this._direction === uUI.ScrollView.DIR_HORIZONTAL) {
            return this.getClosestItemToPositionInCurrentView(p(0, 0.5), p(0.5, 0.5));
        }

        return null;
    },

    /**
     * Query the rightmost item in horizontal list
     * @returns {?uUI.Widget} A item instance.
     */
    getRightmostItemInCurrentView: function () {
        if (this._direction === uUI.ScrollView.DIR_HORIZONTAL) {
            return this.getClosestItemToPositionInCurrentView(p(1, 0.5), p(0.5, 0.5));
        }

        return null;
    },

    /**
     * Query the topmost item in horizontal list
     * @returns {?uUI.Widget} A item instance.
     */
    getTopmostItemInCurrentView: function () {
        if (this._direction === uUI.ScrollView.DIR_VERTICAL) {
            return this.getClosestItemToPositionInCurrentView(p(0.5, 1), p(0.5, 0.5));
        }

        return null;
    },

    /**
     * Query the topmost item in horizontal list
     * @returns {?uUI.Widget} A item instance.
     */
    getBottommostItemInCurrentView: function () {
        if (this._direction === uUI.ScrollView.DIR_VERTICAL) {
            return this.getClosestItemToPositionInCurrentView(p(0.5, 0), p(0.5, 0.5));
        }

        return null;
    },

    _calculateItemDestination: function (positionRatioInView: any, item: any, itemAnchorPoint: any) {
        var contentSize = this.getContentSize();
        var positionInView = p(0, 0);
        positionInView.x += contentSize.width * positionRatioInView.x;
        positionInView.y += contentSize.height * positionRatioInView.y;

        var itemPosition = this._calculateItemPositionWithAnchor(item, itemAnchorPoint);
        return pMult(pSub(itemPosition, positionInView), -1);
    },

    jumpToBottom: function () {
        this.doLayout();
        uUI.ScrollView.prototype.jumpToBottom.call(this);
    },

    jumpToTop: function () {
        this.doLayout();
        uUI.ScrollView.prototype.jumpToTop.call(this);
    },

    jumpToLeft: function () {
        this.doLayout();
        uUI.ScrollView.prototype.jumpToLeft.call(this);
    },

    jumpToRight: function () {
        this.doLayout();
        uUI.ScrollView.prototype.jumpToRight.call(this);
    },

    jumpToTopLeft: function () {
        this.doLayout();
        uUI.ScrollView.prototype.jumpToTopLeft.call(this);
    },

    jumpToTopRight: function () {
        this.doLayout();
        uUI.ScrollView.prototype.jumpToTopRight.call(this);
    },

    jumpToBottomLeft: function () {
        this.doLayout();
        uUI.ScrollView.prototype.jumpToBottomLeft.call(this);
    },

    jumpToBottomRight: function () {
        this.doLayout();
        uUI.ScrollView.prototype.jumpToBottomRight.call(this);
    },

    jumpToPercentVertical: function (percent: any) {
        this.doLayout();
        uUI.ScrollView.prototype.jumpToPercentVertical.call(this, percent);
    },

    jumpToPercentHorizontal: function (percent: any) {
        this.doLayout();
        uUI.ScrollView.prototype.jumpToPercentHorizontal.call(this, percent);
    },

    jumpToPercentBothDirection: function (percent: any) {
        this.doLayout();
        uUI.ScrollView.prototype.jumpToPercentBothDirection.call(this, percent);
    },

    /**
     * Jump to specific item
     * @param itemIndex - Specifies the item's index
     * @param positionRatioInView - Specifies the position with ratio in list view's content size.
     * @param itemAnchorPoint - Specifies an anchor point of each item for position to calculate distance.
     */
    jumpToItem: function (itemIndex: any, positionRatioInView: any, itemAnchorPoint: any) {
        var item = this.getItem(itemIndex);

        if (!item)
            return;

        this.doLayout();

        var destination = this._calculateItemDestination(positionRatioInView, item, itemAnchorPoint);

        if (!this.bounceEnabled) {
            var delta = pSub(destination, this._innerContainer.getPosition());
            var outOfBoundary = this._getHowMuchOutOfBoundary(delta);
            destination.x += outOfBoundary.x;
            destination.y += outOfBoundary.y;
        }

        this._jumpToDestination(destination);
    },

    /**
     * Scroll to specific item
     * @param itemIndex - Specifies the item's index
     * @param positionRatioInView - Specifies the position with ratio in list view's content size.
     * @param itemAnchorPoint - Specifies an anchor point of each item for position to calculate distance.
     * @param {number} [timeInSec = 1.0] Scroll time
     */
    scrollToItem: function (itemIndex: any, positionRatioInView: any, itemAnchorPoint: any, timeInSec: any) {
        if (timeInSec === undefined)
            timeInSec = 1;

        var item = this.getItem(itemIndex);

        if (!item)
            return;

        var destination = this._calculateItemDestination(positionRatioInView, item, itemAnchorPoint);
        this._startAutoScrollToDestination(destination, timeInSec, true);
    },

    /**
     * Requests refresh list view.
     * @deprecated Use method requestDoLayout() instead
     */
    requestRefreshView: function () {
        this._refreshViewDirty = true;
    },

    /**
     * Refreshes list view.
     * @deprecated Use method forceDoLayout() instead
     */
    refreshView: function () {
        this.forceDoLayout()
    },

    /**
     * provides a public _doLayout function for Editor. it calls _doLayout.
     */
    doLayout: function () {
        this._doLayout();
    },

    requestDoLayout: function () {
        this._refreshViewDirty = true;
    },

    _doLayout: function () {
        //uUI.Layout.prototype._doLayout.call(this);
        if (this._refreshViewDirty) {
            var locItems = this._items;
            for (var i = 0; i < locItems.length; i++) {
                var item = locItems[i];
                item.setLocalZOrder(i);
                this._remedyLayoutParameter(item);
            }
            this._updateInnerContainerSize();
            this._innerContainer.forceDoLayout();
            this._refreshViewDirty = false;
        }
    },

    /**
     * Adds event listener to uUI.ListView.
     * @param selector - * @param {Object} [target=]
     * @deprecated since v3.0, please use addEventListener instead.
     */
    addEventListenerListView: function (selector: any, target: any) {
        this._listViewEventListener = target;
        this._listViewEventSelector = selector;
    },

    /**
     * Adds callback function called ListView event triggered
     * @param selector - */
    addEventListener: function (selector: any) {
        this._ccListViewEventCallback = selector;
    },

    _selectedItemEvent: function (event: any) {
        var eventEnum = (event === uUI.Widget.TOUCH_BEGAN) ? uUI.ListView.ON_SELECTED_ITEM_START : uUI.ListView.ON_SELECTED_ITEM_END;
        if (this._listViewEventSelector) {
            if (this._listViewEventListener)
                this._listViewEventSelector.call(this._listViewEventListener, this, eventEnum);
            else
                this._listViewEventSelector(this, eventEnum);
        }
        if (this._ccListViewEventCallback)
            this._ccListViewEventCallback(this, eventEnum);
    },

    /**
     * Intercept touch event, handle its child's touch event.
     * @param eventType - * @param sender - * @param touch - */
    interceptTouchEvent: function (eventType: any, sender: any, touch: any) {
        uUI.ScrollView.prototype.interceptTouchEvent.call(this, eventType, sender, touch);
        if (!this._touchEnabled) {
            return;
        }
        if (eventType !== uUI.Widget.TOUCH_MOVED) {
            var parent = sender;
            while (parent) {
                if (parent && parent.getParent() === this._innerContainer) {
                    this._curSelectedIndex = this.getIndex(parent);
                    break;
                }
                parent = parent.getParent();
            }
            if (sender.isHighlighted())
                this._selectedItemEvent(eventType);
        }
    },

    /**
     * Returns current selected index
     * @returns {number}
     */
    getCurSelectedIndex: function () {
        return this._curSelectedIndex;
    },

    _onSizeChanged: function () {
        uUI.ScrollView.prototype._onSizeChanged.call(this);
        this._refreshViewDirty = true;
    },

    /**
     * Returns the "class name" of uUI.ListView.
     * @returns {string}
     */
    getDescription: function () {
        return "ListView";
    },

    _createCloneInstance: function () {
        return new uUI.ListView();
    },

    _copyClonedWidgetChildren: function (model: any) {
        var arrayItems = model.getItems();
        for (var i = 0; i < arrayItems.length; i++) {
            var item = arrayItems[i];
            this.pushBackCustomItem(item.clone());
        }
    },

    _copySpecialProperties: function (listView: any) {
        if (listView instanceof uUI.ListView) {
            uUI.ScrollView.prototype._copySpecialProperties.call(this, listView);
            this.setItemModel(listView._model);
            this.setItemsMargin(listView._itemsMargin);
            this.setGravity(listView._gravity);

            this._listViewEventListener = listView._listViewEventListener;
            this._listViewEventSelector = listView._listViewEventSelector;
        }
    },

    _startAttenuatingAutoScroll: function (deltaMove: any, initialVelocity: any) {
        var adjustedDeltaMove = deltaMove;

        if (this._items.length !== 0 && this._magneticType !== uUI.ListView.MAGNETIC_NONE) {
            adjustedDeltaMove = this._flattenVectorByDirection(adjustedDeltaMove);

            var howMuchOutOfBoundary = this._getHowMuchOutOfBoundary(adjustedDeltaMove);
            // If the destination is out of boundary, do nothing here. Because it will be handled by bouncing back.
            if (howMuchOutOfBoundary.x === 0 && howMuchOutOfBoundary.y === 0) {
                var magType = this._magneticType;
                if (magType === uUI.ListView.MAGNETIC_BOTH_END) {
                    if (this._direction === uUI.ScrollView.DIR_HORIZONTAL) {
                        magType = (adjustedDeltaMove.x > 0 ? uUI.ListView.MAGNETIC_LEFT : uUI.ListView.MAGNETIC_RIGHT);
                    }
                    else if (this._direction === uUI.ScrollView.DIR_VERTICAL) {
                        magType = (adjustedDeltaMove.y > 0 ? uUI.ListView.MAGNETIC_BOTTOM : uUI.ListView.MAGNETIC_TOP);
                    }
                }

                // Adjust the delta move amount according to the magnetic type
                var magneticAnchorPoint = this._getAnchorPointByMagneticType(magType);
                var magneticPosition = pMult(this._innerContainer.getPosition(), -1);
                magneticPosition.x += this.width * magneticAnchorPoint.x;
                magneticPosition.y += this.height * magneticAnchorPoint.y;

                var pTargetItem = this.getClosestItemToPosition(pSub(magneticPosition, adjustedDeltaMove), magneticAnchorPoint);
                var itemPosition = this._calculateItemPositionWithAnchor(pTargetItem, magneticAnchorPoint);
                adjustedDeltaMove = pSub(magneticPosition, itemPosition);
            }
        }
        uUI.ScrollView.prototype._startAttenuatingAutoScroll.call(this, adjustedDeltaMove, initialVelocity);
    },

    _getAnchorPointByMagneticType: function (magneticType: any) {
        switch (magneticType) {
            case uUI.ListView.MAGNETIC_NONE:
                return p(0, 0);
            case uUI.ListView.MAGNETIC_BOTH_END:
                return p(0, 1);
            case uUI.ListView.MAGNETIC_CENTER:
                return p(0.5, 0.5);
            case uUI.ListView.MAGNETIC_LEFT:
                return p(0, 0.5);
            case uUI.ListView.MAGNETIC_RIGHT:
                return p(1, 0.5);
            case uUI.ListView.MAGNETIC_TOP:
                return p(0.5, 1);
            case uUI.ListView.MAGNETIC_BOTTOM:
                return p(0.5, 0);
        }

        return p(0, 0);
    },

    _startMagneticScroll: function () {
        if (this._items.length === 0 || this._magneticType === uUI.ListView.MAGNETIC_NONE) {
            return;
        }

        // Find the closest item
        var magneticAnchorPoint = this._getAnchorPointByMagneticType(this._magneticType);
        var magneticPosition = pMult(this._innerContainer.getPosition(), -1);
        magneticPosition.x += this.width * magneticAnchorPoint.x;
        magneticPosition.y += this.height * magneticAnchorPoint.y;

        var pTargetItem = this.getClosestItemToPosition(magneticPosition, magneticAnchorPoint);
        this.scrollToItem(this.getIndex(pTargetItem), magneticAnchorPoint, magneticAnchorPoint);
    }
});

/**
 * allocates and initializes a UIListView.
 * @deprecated since v3.0, please use new uUI.ListView() instead.
 */
uUI.ListView.create = function () {
    return new uUI.ListView();
};

// Constants
//listView event type
/**
 * The flag selected item of uUI.ListView's event.
 * @constant
 * @type {number}
 */
uUI.ListView.EVENT_SELECTED_ITEM = 0;

/**
 * The flag selected item start of uUI.ListView's event.
 * @constant
 * @type {number}
 */
uUI.ListView.ON_SELECTED_ITEM_START = 0;
/**
 * The flag selected item end of uUI.ListView's event.
 * @constant
 * @type {number}
 */
uUI.ListView.ON_SELECTED_ITEM_END = 1;

//listView gravity
/**
 * The left flag of uUI.ListView's gravity.
 * @constant
 * @type {number}
 */
uUI.ListView.GRAVITY_LEFT = 0;
/**
 * The right flag of uUI.ListView's gravity.
 * @constant
 * @type {number}
 */
uUI.ListView.GRAVITY_RIGHT = 1;
/**
 * The center horizontal flag of uUI.ListView's gravity.
 * @constant
 * @type {number}
 */
uUI.ListView.GRAVITY_CENTER_HORIZONTAL = 2;
/**
 * The top flag of uUI.ListView's gravity.
 * @constant
 * @type {number}
 */
uUI.ListView.GRAVITY_TOP = 3;
/**
 * The bottom flag of uUI.ListView's gravity.
 * @constant
 * @type {number}
 */
uUI.ListView.GRAVITY_BOTTOM = 4;
/**
 * The center vertical flag of uUI.ListView's gravity.
 * @constant
 * @type {number}
 */
uUI.ListView.GRAVITY_CENTER_VERTICAL = 5;

/**
 * The flag of uUI.ListView's magnetic none type.
 * @constant
 * @type {number}
 */
uUI.ListView.MAGNETIC_NONE = 0;
/**
 * The flag of uUI.ListView's magnetic center type.<br/>
 * ListView tries to align its items in center of current view.
 * @constant
 * @type {number}
 */
uUI.ListView.MAGNETIC_CENTER = 1;
/**
 * The flag of uUI.ListView's magnetic both end type.<br/>
 * ListView tries to align its items in left or right end if it is horizontal, top or bottom in vertical. <br/>
 * The aligning side (left or right, top or bottom) is determined by user's scroll direction.
 * @constant
 * @type {number}
 */
uUI.ListView.MAGNETIC_BOTH_END = 2;
/**
 * The flag of uUI.ListView's magnetic left type.
 * @constant
 * @type {number}
 */
uUI.ListView.MAGNETIC_LEFT = 3;
/**
 * The flag of uUI.ListView's magnetic right type.
 * @constant
 * @type {number}
 */
uUI.ListView.MAGNETIC_RIGHT = 4;
/**
 * The flag of uUI.ListView's magnetic top type.
 * @constant
 * @type {number}
 */
uUI.ListView.MAGNETIC_TOP = 5;
/**
 * The flag of uUI.ListView's magnetic bottom type.
 * @constant
 * @type {number}
 */
uUI.ListView.MAGNETIC_BOTTOM = 6;
