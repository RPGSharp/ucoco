import { p } from '../../../../core/cocoa/uGeometry.js'
import { pLength } from '../../../../core/support/uPointExtension.js'
import { pSub } from '../../../../core/support/uPointExtension.js'
import { color } from '../../../../core/platform/uTypes.js'
import { assert } from '../../../../RuntimeState.js'
import { uUI } from '../../system/CocosGUI.js'
/**
 * The PageView control of Cocos UI.
 * @class * @extends uUI.ListView
 * @example
 * var pageView = new uUI.PageView();
 * pageView.setTouchEnabled(true);
 * pageView.addPage(new uUI.Layout());
 * this.addChild(pageView);
 */
uUI.PageView = uUI.ListView.extend(/** @lends uUI.PageView# */{
    _curPageIdx: 0,
    _childFocusCancelOffset: 0,
    _pageViewEventListener: null,
    _pageViewEventSelector: null,
    _className: "PageView",

    _indicator: null,
    _indicatorPositionAsAnchorPoint: null,
    /**
     * Allocates and initializes a UIPageView.
     * Constructor of uUI.PageView. please do not call this function by yourself, you should pass the parameters to constructor to initialize it .
     * @example
     * // example
     * var uiPageView = new uUI.PageView();
     */
    ctor: function () {
        uUI.ListView.prototype.ctor.call(this);

        this._childFocusCancelOffset = 5;
        this._indicatorPositionAsAnchorPoint = p(0.5, 0.1);
        this._pageViewEventListener = null;
        this._pageViewEventSelector = null;

        this.setDirection(uUI.ScrollView.DIR_HORIZONTAL);
        this.setMagneticType(uUI.ListView.MAGNETIC_CENTER);
        this.setScrollBarEnabled(false);
    },

    /**
     * Add a widget to a page of PageView.
     * @deprecated since v3.9, please use 'insertPage(Widget* page, int idx)' instead.
     * @param widget - widget to be added to PageView.
     * @param pageIdx - index of page.
     * @param forceCreate - if force create and there is no page exist, PageView would create a default page for adding widget.
     */
    addWidgetToPage: function (widget: any, pageIdx: any, forceCreate: any) {
        this.insertCustomItem(widget, pageIdx);
    },

    /**
     * Insert a page into the end of PageView.
     * @param page - Page to be inserted.
     */
    addPage: function (page: any) {
        this.pushBackCustomItem(page);
    },

    /**
     * Insert a page into PageView at a given index.
     * @param page - Page to be inserted.
     * @param idx - A given index.
     */
    insertPage: function (page: any, idx: any) {
        this.insertCustomItem(page, idx);
    },

    /**
     * Removes a page from PageView.
     * @param page - Page to be removed.
     */
    removePage: function (page: any) {
        this.removeItem(this.getIndex(page));
    },

    /**
     * Removes a page at index of PageView.
     * @param index - A given index.
     */
    removePageAtIndex: function (index: any) {
        this.removeItem(index);
    },

    /**
     * Removes all pages from PageView
     */
    removeAllPages: function () {
        this.removeAllItems();
    },

    /**
     * scroll PageView to index.
     * @param idx - A given index in the PageView. Index start from 0 to pageCount -1.
     */
    scrollToItem: function (idx: any) {
        uUI.ListView.prototype.scrollToItem.call(this, idx, p(0.5, 0.5), p(0.5, 0.5));
    },

    /**
     * scroll PageView to index.
     * @param idx - A given index in the PageView. Index start from 0 to pageCount -1.
     */
    scrollToPage: function (idx: any) {
        this.scrollToItem(idx);
    },


    _doLayout: function () {
        if (!this._refreshViewDirty)
            return;

        uUI.ListView.prototype._doLayout.call(this);

        if (this._indicator) {
            var index = this.getIndex(this.getCenterItemInCurrentView());
            this._indicator.indicate(index);
        }

        this._refreshViewDirty = false;
    },

    /**
     * Changes scroll direction of uUI.PageView.
     * @param direction - */
    setDirection: function (direction: any) {
        uUI.ListView.prototype.setDirection.call(this, direction);
        if (direction === uUI.ScrollView.DIR_HORIZONTAL) {
            this._indicatorPositionAsAnchorPoint = p(0.5, 0.1);
        }
        else if (direction === uUI.ScrollView.DIR_VERTICAL) {
            this._indicatorPositionAsAnchorPoint = p(0.1, 0.5);
        }

        if (this._indicator) {
            this._indicator.setDirection(direction);
            this._refreshIndicatorPosition();
        }
    },

    /**
     * Set custom scroll threshold to page view. If you don't specify the value, the pageView will scroll when half page view width reached.
     * @since v3.2
     * @param threshold
     * @deprecated Since v3.9, this method has no effect.
     */
    setCustomScrollThreshold: function (threshold: any) {

    },

    /**
     * Returns user defined scroll page threshold.
     * @since v3.2
     * @deprecated Since v3.9, this method always returns 0.
     */
    getCustomScrollThreshold: function () {
        return 0;
    },

    /**
     * Set using user defined scroll page threshold or not. If you set it to false, then the default scroll threshold is pageView.width / 2.
     * @since v3.2
     * @deprecated Since v3.9, this method has no effect.
     */
    setUsingCustomScrollThreshold: function (flag: any) {
    },

    /**
     * Queries whether we are using user defined scroll page threshold or not
     * @deprecated Since v3.9, this method always returns false.
     */
    isUsingCustomScrollThreshold: function () {
        return false;
    },

    _moveInnerContainer: function (deltaMove: any, canStartBounceBack: any) {
        uUI.ListView.prototype._moveInnerContainer.call(this, deltaMove, canStartBounceBack);
        this._curPageIdx = this.getIndex(this.getCenterItemInCurrentView());
        if (this._indicator) {
            this._indicator.indicate(this._curPageIdx);
        }
    },

    _onItemListChanged: function () {
        uUI.ListView.prototype._onItemListChanged.call(this);
        if (this._indicator) {
            this._indicator.reset(this._items.length);
        }
    },

    _onSizeChanged: function () {
        uUI.ListView.prototype._onSizeChanged.call(this);
        this._refreshIndicatorPosition();
    },

    _remedyLayoutParameter: function (item: any) {
        item.setContentSize(this.getContentSize());
        uUI.ListView.prototype._remedyLayoutParameter.call(this, item);
    },

    _refreshIndicatorPosition: function () {
        if (this._indicator) {
            var contentSize = this.getContentSize();
            var posX = contentSize.width * this._indicatorPositionAsAnchorPoint.x;
            var posY = contentSize.height * this._indicatorPositionAsAnchorPoint.y;
            this._indicator.setPosition(p(posX, posY));
        }
    },

    _handleReleaseLogic: function (touchPoint: any) {

        uUI.ScrollView.prototype._handleReleaseLogic.call(this, touchPoint);

        if (this._items.length <= 0)
            return;

        var touchMoveVelocity = this._flattenVectorByDirection(this._calculateTouchMoveVelocity());

        var INERTIA_THRESHOLD = 500;
        if (pLength(touchMoveVelocity) < INERTIA_THRESHOLD) {
            this._startMagneticScroll();
        }
        else {
            // Handle paging by inertia force.
            var currentPage = this.getItem(this._curPageIdx);
            var destination = this._calculateItemDestination(p(0.5, 0.5), currentPage, p(0.5, 0.5));
            var deltaToCurrentPage = pSub(destination, this.getInnerContainerPosition());
            deltaToCurrentPage = this._flattenVectorByDirection(deltaToCurrentPage);

            // If the direction of displacement to current page and the direction of touch are same, just start magnetic scroll to the current page.
            // Otherwise, move to the next page of touch direction.
            if (touchMoveVelocity.x * deltaToCurrentPage.x > 0 || touchMoveVelocity.y * deltaToCurrentPage.y > 0) {
                this._startMagneticScroll();
            }
            else {
                if (touchMoveVelocity.x < 0 || touchMoveVelocity.y > 0) {
                    ++this._curPageIdx;
                }
                else {
                    --this._curPageIdx;
                }
                this._curPageIdx = Math.min(this._curPageIdx, this._items.length);
                this._curPageIdx = Math.max(this._curPageIdx, 0);
                this.scrollToItem(this._curPageIdx);
            }
        }

    },

    _getAutoScrollStopEpsilon: function () {
        return 0.001;
    },

    _pageTurningEvent: function () {
        if (this._pageViewEventSelector) {
            if (this._pageViewEventListener)
                this._pageViewEventSelector.call(this._pageViewEventListener, this, uUI.PageView.EVENT_TURNING);
            else
                this._pageViewEventSelector(this, uUI.PageView.EVENT_TURNING);
        }
        if (this._ccEventCallback)
            this._ccEventCallback(this, uUI.PageView.EVENT_TURNING);
    },

    /**
     * Adds event listener to uUI.PageView.
     * @param selector - * @param {Object} [target=]
     * @deprecated since v3.0, please use addEventListener instead.
     */
    addEventListenerPageView: function (selector: any, target: any) {
        this._pageViewEventSelector = selector;
        this._pageViewEventListener = target;
    },

    addEventListener: function (selector: any) {
        this._ccEventCallback = function (ref: any, eventType: any) {
            if (eventType == uUI.ScrollView.EVENT_AUTOSCROLL_ENDED)
                selector(this, eventType)
        };
    },

    /**
     * Jump to a page with a given index without scrolling.
     * This is the different between scrollToPage.
     * @param index - A given index in PageView. Index start from 0 to pageCount -1.
     */
    setCurrentPageIndex: function (index: any) {
        this.jumpToItem(index, p(0.5, 0.5), p(0.5, 0.5));
    },

    /**
     * Jump to a page with a given index without scrolling.
     * This is the different between scrollToPage.
     * @param index - A given index in PageView. Index start from 0 to pageCount -1.
     * @deprecated since v3.9, this is deprecated. Use `setCurrentPageIndex()` instead.
     */
    setCurPageIndex: function (index: any) {
        this.setCurrentPageIndex(index);
    },

    /**
     * Returns current page index
     * @returns {number}
     */
    getCurrentPageIndex: function () {
        return this._curPageIdx;
    },

    /**
     * Returns current page index
     * @deprecated since v3.9, this is deprecated. Use `getCurrentPageIndex()` instead.
     * @returns {number}
     */
    getCurPageIndex: function () {
        var widget = this.getCenterItemInCurrentView();
        return this.getIndex(widget);
    },

    /**
     * Returns all pages of PageView
     * @returns {Array}
     */
    getPages: function () {
        return this.getItems();
    },

    /**
     * Returns a page from PageView by index
     * @param index - * @returns {uUI.Layout}
     */
    getPage: function (index: any) {
        return this.getItem(index);
    },

    /**
     * Returns the "class name" of uUI.PageView.
     * @returns {string}
     */
    getDescription: function () {
        return "PageView";
    },

    _createCloneInstance: function () {
        return new uUI.PageView();
    },

    _copyClonedWidgetChildren: function (model: any) {
        var arrayPages = model.getPages();
        for (var i = 0; i < arrayPages.length; i++) {
            var page = arrayPages[i];
            this.addPage(page.clone());
        }
    },

    _copySpecialProperties: function (pageView: any) {
        uUI.ListView.prototype._copySpecialProperties.call(this, pageView);
        this._ccEventCallback = pageView._ccEventCallback;
        this._pageViewEventListener = pageView._pageViewEventListener;
        this._pageViewEventSelector = pageView._pageViewEventSelector;
        this._customScrollThreshold = pageView._customScrollThreshold;
    },


    /**
     * Toggle page indicator enabled.
     * @param enabled - True if enable page indicator, false otherwise.
     */
    setIndicatorEnabled: function (enabled: any) {
        if (enabled == (this._indicator !== null)) {
            return;
        }

        if (!enabled) {
            this.removeProtectedChild(this._indicator);
            this._indicator = null;
        }
        else {
            this._indicator = new uUI.PageViewIndicator();
            this._indicator.setDirection(this.getDirection());
            this.addProtectedChild(this._indicator, 10000);
            this.setIndicatorSelectedIndexColor(color(100, 100, 255));
            this._refreshIndicatorPosition();
        }
    },

    /**
     * Query page indicator state.
     * @returns {boolean} True if page indicator is enabled, false otherwise.
     */
    getIndicatorEnabled: function () {
        return this._indicator !== null;
    },

    /**
     * Set the page indicator's position using anchor point.
     * @param positionAsAnchorPoint - The position as anchor point.
     */
    setIndicatorPositionAsAnchorPoint: function (positionAsAnchorPoint: any) {
        this._indicatorPositionAsAnchorPoint = positionAsAnchorPoint;
        this._refreshIndicatorPosition();
    },

    /**
     * Get the page indicator's position as anchor point.
     * @returns {Point}
     */
    getIndicatorPositionAsAnchorPoint: function () {
        return this._indicatorPositionAsAnchorPoint;
    },

    /**
     * Set the page indicator's position in page view.
     * @param position - The position in page view
     */
    setIndicatorPosition: function (position: any) {
        if (this._indicator) {
            var contentSize = this.getContentSize();
            this._indicatorPositionAsAnchorPoint.x = position.x / contentSize.width;
            this._indicatorPositionAsAnchorPoint.y = position.y / contentSize.height;
            this._indicator.setPosition(position);
        }
    },

    /**
     * Get the page indicator's position.
     * @returns {Point}
     */
    getIndicatorPosition: function () {
        assert(this._indicator !== null, "");
        return this._indicator.getPosition();
    },

    /**
     * Set space between page indicator's index nodes.
     * @param spaceBetweenIndexNodes - Space between nodes in pixel.
     */
    setIndicatorSpaceBetweenIndexNodes: function (spaceBetweenIndexNodes: any) {
        if (this._indicator) {
            this._indicator.setSpaceBetweenIndexNodes(spaceBetweenIndexNodes);
        }
    },

    /**
     * Get the space between page indicator's index nodes.
     * @returns {number}
     */
    getIndicatorSpaceBetweenIndexNodes: function () {
        assert(this._indicator !== null, "");
        return this._indicator.getSpaceBetweenIndexNodes();
    },

    /**
     * Set color of page indicator's selected index.
     * @param color - Color for indicator
     */
    setIndicatorSelectedIndexColor: function (color: any) {
        if (this._indicator) {
            this._indicator.setSelectedIndexColor(color);
        }
    },

    /**
     * Get the color of page indicator's selected index.
     * @returns {Color}
     */
    getIndicatorSelectedIndexColor: function () {
        assert(this._indicator !== null, "");
        return this._indicator.getSelectedIndexColor();
    },

    /**
     * Set color of page indicator's index nodes.
     * @param color - Color for indicator
     */
    setIndicatorIndexNodesColor: function (color: any) {
        if (this._indicator) {
            this._indicator.setIndexNodesColor(color);
        }
    },

    /**
     * Get the color of page indicator's index nodes.
     * @returns {Color}
     */
    getIndicatorIndexNodesColor: function () {
        assert(this._indicator !== null, "");
        return this._indicator.getIndexNodesColor();
    },

    /**
     * Set scale of page indicator's index nodes.
     * @param scale - Scale for indicator
     */
    setIndicatorIndexNodesScale: function (indexNodesScale: any) {
        if (this._indicator) {
            this._indicator.setIndexNodesScale(indexNodesScale);
            this._indicator.indicate(this._curPageIdx);
        }
    },

    /**
     * Get the scale of page indicator's index nodes.
     * @returns {Number}
     */
    getIndicatorIndexNodesScale: function () {
        assert(this._indicator !== null, "");
        return this._indicator.getIndexNodesScale();
    },

    /**
     * Sets texture of indicator index nodes
     * @param texName - * @param {uUI.Widget.LOCAL_TEXTURE | uUI.Widget.PLIST_TEXTURE} [texType = uUI.Widget.LOCAL_TEXTURE]
     */
    setIndicatorIndexNodesTexture: function (texName: any, texType: any) {
        if (this._indicator) {
            this._indicator.setIndexNodesTexture(texName, texType);
            this._indicator.indicate(this._curPageIdx);
        }
    }
});
/**
 * allocates and initializes a UIPageView.
 * @deprecated since v3.0, please use new uUI.PageView() instead.
 * @returns {uUI.PageView}
 */
uUI.PageView.create = function () {
    return new uUI.PageView();
};

// Constants
//PageView event
/**
 * The turning flag of uUI.PageView's event.
 * @constant
 * @type {number}
 */
uUI.PageView.EVENT_TURNING = 0;

//PageView touch direction
/**
 * The left flag of uUI.PageView's touch direction.
 * @constant
 * @type {number}
 */
uUI.PageView.TOUCH_DIR_LEFT = 0;
/**
 * The right flag of uUI.PageView's touch direction.
 * @constant
 * @type {number}
 */
uUI.PageView.TOUCH_DIR_RIGHT = 1;

//PageView auto scroll direction
/**
 * The right flag of uUI.PageView's auto scroll direction.
 * @constant
 * @type {number}
 */
uUI.PageView.DIRECTION_LEFT = 0;
/**
 * The right flag of uUI.PageView's auto scroll direction.
 * @constant
 * @type {number}
 */
uUI.PageView.DIRECTION_RIGHT = 1;
