import { size as _uSize } from '../../../core/cocoa/uGeometry.js'
export let TABLEVIEW_FILL_TOPDOWN: any
export let TABLEVIEW_FILL_BOTTOMUP: any
export let TableViewCell: any
export let TableViewDelegate: any
export let TableViewDataSource: any
export let TableView: any
import { Node } from '../../../core/base-nodes/uNode.js'
import { INVALID_INDEX } from '../../../core/platform/uMacro.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
import { ScrollViewDelegate } from './uScrollView.js'
import { Class } from '../../../core/platform/uClass.js'
import { ScrollView } from './uScrollView.js'
import { SCROLLVIEW_DIRECTION_NONE } from './uScrollView.js'
import { SCROLLVIEW_DIRECTION_HORIZONTAL } from './uScrollView.js'
import { p } from '../../../core/cocoa/uGeometry.js'
import { arrayRemoveObject } from '../../../core/platform/uMacro.js'
import { ArrayForObjectSorting } from './uSorting.js'
import { SCROLLVIEW_DIRECTION_VERTICAL } from './uScrollView.js'
import { rectContainsPoint } from '../../../core/cocoa/uGeometry.js'
import { size } from '../../../core/cocoa/uGeometry.js'
/**
 * The constant value of the fill style from top to bottom for TableView
 * @constant
 * @type {number}
 */
TABLEVIEW_FILL_TOPDOWN = 0;

/**
 * The constant value of the fill style from bottom to top for TableView
 * @constant
 * @type {number}
 */
TABLEVIEW_FILL_BOTTOMUP = 1;

/**
 * Abstract class for SWTableView cell node
 * @class * @abstract
 * @extends Node
 *
 * @property objectId - - The index used internally by SWTableView and its subclasses
 */
TableViewCell = Node.extend(/** @lends TableViewCell# */{
    _idx: 0,
    _className: "TableViewCell",

    /**
     * The index used internally by SWTableView and its subclasses
     */
    getIdx: function () {
        return this._idx;
    },
    setIdx: function (idx: any) {
        this._idx = idx;
    },

    /**
     * Cleans up any resources linked to this cell and resets <code>idx</code> property.
     */
    reset: function () {
        this._idx = INVALID_INDEX;
    },

    setObjectID: function (idx: any) {
        this._idx = idx;
    },
    getObjectID: function () {
        return this._idx;
    }
});

var _p = TableViewCell.prototype;

/** @expose */
_p.objectId;
defineGetterSetter(_p, "objectId", _p.getObjectID, _p.setObjectID);

_p = null;

/**
 * Sole purpose of this delegate is to single touch event in this version.
 */
TableViewDelegate = ScrollViewDelegate.extend(/** @lends TableViewDelegate# */{
    /**
     * Delegate to respond touch event
     *
     * @param table - table contains the given cell
     * @param cell - cell that is touched
     */
    tableCellTouched: function (table: any, cell: any) {
    },

    /**
     * Delegate to respond a table cell press event.
     *
     * @param table - table contains the given cell
     * @param cell - cell that is pressed
     */
    tableCellHighlight: function (table: any, cell: any) {
    },

    /**
     * Delegate to respond a table cell release event
     *
     * @param table - table contains the given cell
     * @param cell - cell that is pressed
     */
    tableCellUnhighlight: function (table: any, cell: any) {

    },

    /**
     * <p>
     * Delegate called when the cell is about to be recycled. Immediately                     <br/>
     * after this call the cell will be removed from the scene graph and                      <br/>
     * recycled.
     * </p>
     * @param table table contains the given cell
     * @param cell  cell that is pressed
     */
    tableCellWillRecycle: function (table: any, cell: any) {

    }
});

/**
 * Data source that governs table backend data.
 */
TableViewDataSource = Class.extend(/** @lends TableViewDataSource# */{
    /**
     * cell size for a given index
     * @param table - table to hold the instances of Class
     * @param idx - the index of a cell to get a size
     * @returns {Size} size of a cell at given index
     */
    tableCellSizeForIndex: function (table: any, idx: any) {
        return this.cellSizeForTable(table);
    },
    /**
     * cell height for a given table.
     *
     * @param table - table to hold the instances of Class
     * @returns {Size} cell size
     */
    cellSizeForTable: function (table: any) {
        return size(0, 0);
    },

    /**
     * a cell instance at a given index
     * @param table - table to hold the instances of Class
     * @param idx index to search for a cell
     * @returns {TableView} cell found at idx
     */
    tableCellAtIndex: function (table: any, idx: any) {
        return null;
    },

    /**
     * Returns number of cells in a given table view.
     * @param table - table to hold the instances of Class
     * @returns {Number} number of cells
     */
    numberOfCellsInTableView: function (table: any) {
        return 0;
    }
});

/**
 * UITableView counterpart for cocos2d for iphone.
 * this is a very basic, minimal implementation to bring UITableView-like component into cocos2d world.
 *
 * @class * @extends ScrollView
 *
 * @property dataSource - - The data source of the table view
 * @property delegate - - The event delegate of the table view
 * @property verticalFillOrder - - The index to determine how cell is ordered and filled in the view
 *
 */
TableView = ScrollView.extend(/** @lends TableView# */{
    _vOrdering: null,
    _indices: null,
    _cellsFreed: null,
    _dataSource: null,
    _tableViewDelegate: null,
    _oldDirection: null,
    _cellsPositions: null,                       //vector with all cell positions
    _touchedCell: null,

    /**
     * The
     * @param dataSource
     * @param size
     * @param container
     */
    ctor: function (dataSource: any, size: any, container: any) {
        ScrollView.prototype.ctor.call(this);
        this._oldDirection = SCROLLVIEW_DIRECTION_NONE;
        this._cellsPositions = [];

        this.initWithViewSize(size, container);
        this.setDataSource(dataSource);
        this._updateCellPositions();
        this._updateContentSize();
    },

    __indexFromOffset: function (offset: any) {
        var low = 0;
        var high = this._dataSource.numberOfCellsInTableView(this) - 1;
        var search: any;
        switch (this.getDirection()) {
            case SCROLLVIEW_DIRECTION_HORIZONTAL:
                search = offset.x;
                break;
            default:
                search = offset.y;
                break;
        }

        var locCellsPositions = this._cellsPositions;
        while (high >= low) {
            var index = 0 | (low + (high - low) / 2);
            var cellStart = locCellsPositions[index];
            var cellEnd = locCellsPositions[index + 1];

            if (search >= cellStart && search <= cellEnd) {
                return index;
            } else if (search < cellStart) {
                high = index - 1;
            } else {
                low = index + 1;
            }
        }

        if (low <= 0)
            return 0;
        return -1;
    },

    _indexFromOffset: function (offset: any) {
        var locOffset = {x: offset.x, y: offset.y};
        var locDataSource = this._dataSource;
        var maxIdx = locDataSource.numberOfCellsInTableView(this) - 1;

        if (this._vOrdering === TABLEVIEW_FILL_TOPDOWN)
            locOffset.y = this.getContainer().getContentSize().height - locOffset.y;

        var index = this.__indexFromOffset(locOffset);
        if (index !== -1) {
            index = Math.max(0, index);
            if (index > maxIdx)
                index = INVALID_INDEX;
        }
        return index;
    },

    __offsetFromIndex: function (index: any) {
        var offset: any;
        switch (this.getDirection()) {
            case SCROLLVIEW_DIRECTION_HORIZONTAL:
                offset = p(this._cellsPositions[index], 0);
                break;
            default:
                offset = p(0, this._cellsPositions[index]);
                break;
        }

        return offset;
    },

    _offsetFromIndex: function (index: any) {
        var offset = this.__offsetFromIndex(index);

        var cellSize = this._dataSource.tableCellSizeForIndex(this, index);
        if (this._vOrdering === TABLEVIEW_FILL_TOPDOWN)
            offset.y = this.getContainer().getContentSize().height - offset.y - cellSize.height;

        return offset;
    },

    _updateCellPositions: function () {
        var cellsCount = this._dataSource.numberOfCellsInTableView(this);
        var locCellsPositions = this._cellsPositions;

        if (cellsCount > 0) {
            var currentPos = 0;
            var cellSize: any, locDataSource = this._dataSource;
            for (var i = 0; i < cellsCount; i++) {
                locCellsPositions[i] = currentPos;
                cellSize = locDataSource.tableCellSizeForIndex(this, i);
                switch (this.getDirection()) {
                    case SCROLLVIEW_DIRECTION_HORIZONTAL:
                        currentPos += cellSize.width;
                        break;
                    default:
                        currentPos += cellSize.height;
                        break;
                }
            }
            this._cellsPositions[cellsCount] = currentPos;//1 extra value allows us to get right/bottom of the last cell
        }
    },

    _updateContentSize: function () {
        var size = _uSize(0, 0);

        var cellsCount = this._dataSource.numberOfCellsInTableView(this);

        if (cellsCount > 0) {
            var maxPosition = this._cellsPositions[cellsCount];
            switch (this.getDirection()) {
                case SCROLLVIEW_DIRECTION_HORIZONTAL:
                    size = _uSize(maxPosition, this._viewSize.height);
                    break;
                default:
                    size = _uSize(this._viewSize.width, maxPosition);
                    break;
            }
        }

        this.setContentSize(size);

        if (this._oldDirection !== this._direction) {
            if (this._direction === SCROLLVIEW_DIRECTION_HORIZONTAL) {
                this.setContentOffset(p(0, 0));
            } else {
                this.setContentOffset(p(0, this.minContainerOffset().y));
            }
            this._oldDirection = this._direction;
        }
    },

    _moveCellOutOfSight: function (cell: any) {
        if (this._tableViewDelegate && this._tableViewDelegate.tableCellWillRecycle)
            this._tableViewDelegate.tableCellWillRecycle(this, cell);

        this._cellsFreed.addObject(cell);
        this._cellsUsed.removeSortedObject(cell);
        arrayRemoveObject(this._indices, cell.getIdx());

        cell.reset();
        if (cell.getParent() === this.getContainer()) {
            this.getContainer().removeChild(cell, true);
        }
    },

    _setIndexForCell: function (index: any, cell: any) {
        cell.setAnchorPoint(0, 0);
        cell.setPosition(this._offsetFromIndex(index));
        cell.setIdx(index);
    },

    _addCellIfNecessary: function (cell: any) {
        if (cell.getParent() !== this.getContainer()) {
            this.getContainer().addChild(cell);
        }
        this._cellsUsed.insertSortedObject(cell);
        var locIndices = this._indices, addIdx = cell.getIdx();
        if (locIndices.indexOf(addIdx) === -1) {
            locIndices.push(addIdx);
            //sort
            locIndices.sort(function (a: any, b: any) {
                return a - b;
            });
        }
    },

    /**
     * data source
     */
    getDataSource: function () {
        return this._dataSource;
    },
    setDataSource: function (source: any) {
        this._dataSource = source;
    },

    /**
     * delegate
     */
    getDelegate: function () {
        return this._tableViewDelegate;
    },

    setDelegate: function (delegate: any) {
        this._tableViewDelegate = delegate;
    },

    /**
     * determines how cell is ordered and filled in the view.
     */
    setVerticalFillOrder: function (fillOrder: any) {
        if (this._vOrdering !== fillOrder) {
            this._vOrdering = fillOrder;
            if (this._cellsUsed.count() > 0) {
                this.reloadData();
            }
        }
    },
    getVerticalFillOrder: function () {
        return this._vOrdering;
    },

    initWithViewSize: function (size: any, container: any) {
        if (ScrollView.prototype.initWithViewSize.call(this, size, container)) {
            this._cellsUsed = new ArrayForObjectSorting();
            this._cellsFreed = new ArrayForObjectSorting();
            this._indices = [];
            this._tableViewDelegate = null;
            this._vOrdering = TABLEVIEW_FILL_BOTTOMUP;
            this.setDirection(SCROLLVIEW_DIRECTION_VERTICAL);

            ScrollView.prototype.setDelegate.call(this, this);
            return true;
        }
        return false;
    },

    /**
     * Updates the content of the cell at a given index.
     *
     * @param idx index to find a cell
     */
    updateCellAtIndex: function (idx: any) {
        if (idx === INVALID_INDEX || idx > this._dataSource.numberOfCellsInTableView(this) - 1)
            return;

        var cell = this.cellAtIndex(idx);
        if (cell)
            this._moveCellOutOfSight(cell);

        cell = this._dataSource.tableCellAtIndex(this, idx);
        this._setIndexForCell(idx, cell);
        this._addCellIfNecessary(cell);
    },

    /**
     * Inserts a new cell at a given index
     *
     * @param idx location to insert
     */
    insertCellAtIndex: function (idx: any) {
        if (idx === INVALID_INDEX || idx > this._dataSource.numberOfCellsInTableView(this) - 1)
            return;

        var newIdx: any, locCellsUsed = this._cellsUsed;
        var cell = locCellsUsed.objectWithObjectID(idx);
        if (cell) {
            newIdx = locCellsUsed.indexOfSortedObject(cell);
            for (var i = newIdx; i < locCellsUsed.count(); i++) {
                cell = locCellsUsed.objectAtIndex(i);
                this._setIndexForCell(cell.getIdx() + 1, cell);
            }
        }

        //insert a new cell
        cell = this._dataSource.tableCellAtIndex(this, idx);
        this._setIndexForCell(idx, cell);
        this._addCellIfNecessary(cell);

        this._updateCellPositions();
        this._updateContentSize();
    },

    /**
     * Removes a cell at a given index
     *
     * @param idx index to find a cell
     */
    removeCellAtIndex: function (idx: any) {
        if (idx === INVALID_INDEX || idx > this._dataSource.numberOfCellsInTableView(this) - 1)
            return;

        var cell = this.cellAtIndex(idx);
        if (!cell)
            return;

        var locCellsUsed = this._cellsUsed;
        var newIdx = locCellsUsed.indexOfSortedObject(cell);

        //remove first
        this._moveCellOutOfSight(cell);
        arrayRemoveObject(this._indices, idx);
        this._updateCellPositions();

        for (var i = locCellsUsed.count() - 1; i > newIdx; i--) {
            cell = locCellsUsed.objectAtIndex(i);
            this._setIndexForCell(cell.getIdx() - 1, cell);
        }
    },

    /**
     * reloads data from data source.  the view will be refreshed.
     */
    reloadData: function () {
        this._oldDirection = SCROLLVIEW_DIRECTION_NONE;
        var locCellsUsed = this._cellsUsed, locCellsFreed = this._cellsFreed, locContainer = this.getContainer();
        for (var i = 0, len = locCellsUsed.count(); i < len; i++) {
            var cell = locCellsUsed.objectAtIndex(i);

            if (this._tableViewDelegate && this._tableViewDelegate.tableCellWillRecycle)
                this._tableViewDelegate.tableCellWillRecycle(this, cell);

            locCellsFreed.addObject(cell);
            cell.reset();
            if (cell.getParent() === locContainer)
                locContainer.removeChild(cell, true);
        }

        this._indices = [];
        this._cellsUsed = new ArrayForObjectSorting();

        this._updateCellPositions();
        this._updateContentSize();
        if (this._dataSource.numberOfCellsInTableView(this) > 0)
            this.scrollViewDidScroll(this);

        this.setNodeDirty();
    },

    /**
     * Dequeues a free cell if available. nil if not.
     *
     * @returns {TableViewCell} free cell
     */
    dequeueCell: function () {
        if (this._cellsFreed.count() === 0) {
            return null;
        } else {
            var cell = this._cellsFreed.objectAtIndex(0);
            this._cellsFreed.removeObjectAtIndex(0);
            return cell;
        }
    },

    /**
     * Returns an existing cell at a given index. Returns nil if a cell is nonexistent at the moment of query.
     *
     * @param idx index
     * @returns {TableViewCell} a cell at a given index
     */
    cellAtIndex: function (idx: any) {
        var i = this._indices.indexOf(idx);
        if (i === -1)
            return null;
        return this._cellsUsed.objectWithObjectID(idx);
    },

    scrollViewDidScroll: function (view: any) {
        var locDataSource = this._dataSource;
        var countOfItems = locDataSource.numberOfCellsInTableView(this);
        if (0 === countOfItems)
            return;

        if (this._tableViewDelegate !== null && this._tableViewDelegate.scrollViewDidScroll)
            this._tableViewDelegate.scrollViewDidScroll(this);

        var idx = 0, locViewSize = this._viewSize, locContainer = this.getContainer();
        var offset = this.getContentOffset();
        offset.x *= -1;
        offset.y *= -1;

        var maxIdx = Math.max(countOfItems - 1, 0);

        if (this._vOrdering === TABLEVIEW_FILL_TOPDOWN)
            offset.y = offset.y + locViewSize.height / locContainer.getScaleY();
        var startIdx = this._indexFromOffset(offset);
        if (startIdx === INVALID_INDEX)
            startIdx = countOfItems - 1;

        if (this._vOrdering === TABLEVIEW_FILL_TOPDOWN)
            offset.y -= locViewSize.height / locContainer.getScaleY();
        else
            offset.y += locViewSize.height / locContainer.getScaleY();
        offset.x += locViewSize.width / locContainer.getScaleX();

        var endIdx = this._indexFromOffset(offset);
        if (endIdx === INVALID_INDEX)
            endIdx = countOfItems - 1;

        var cell: any, locCellsUsed = this._cellsUsed;
        if (locCellsUsed.count() > 0) {
            cell = locCellsUsed.objectAtIndex(0);
            idx = cell.getIdx();
            while (idx < startIdx) {
                this._moveCellOutOfSight(cell);
                if (locCellsUsed.count() > 0) {
                    cell = locCellsUsed.objectAtIndex(0);
                    idx = cell.getIdx();
                } else
                    break;
            }
        }

        if (locCellsUsed.count() > 0) {
            cell = locCellsUsed.lastObject();
            idx = cell.getIdx();
            while (idx <= maxIdx && idx > endIdx) {
                this._moveCellOutOfSight(cell);
                if (locCellsUsed.count() > 0) {
                    cell = locCellsUsed.lastObject();
                    idx = cell.getIdx();
                } else
                    break;
            }
        }

        var locIndices = this._indices;
        for (var i = startIdx; i <= endIdx; i++) {
            if (locIndices.indexOf(i) !== -1)
                continue;
            this.updateCellAtIndex(i);
        }
    },

    scrollViewDidZoom: function (view: any) {
    },

    onTouchEnded: function (touch: any, event: any) {
        if (!this.isVisible())
            return;

        if (this._touchedCell) {
            var bb = this.getBoundingBox();
            var tmpOrigin = p(bb.x, bb.y);
            tmpOrigin = this._parent.convertToWorldSpace(tmpOrigin);
            bb.x = tmpOrigin.x;
            bb.y = tmpOrigin.y;
            var locTableViewDelegate = this._tableViewDelegate;
            if (rectContainsPoint(bb, touch.getLocation()) && locTableViewDelegate !== null) {
                if (locTableViewDelegate.tableCellUnhighlight)
                    locTableViewDelegate.tableCellUnhighlight(this, this._touchedCell);
                if (locTableViewDelegate.tableCellTouched)
                    locTableViewDelegate.tableCellTouched(this, this._touchedCell);
            }
            this._touchedCell = null;
        }
        ScrollView.prototype.onTouchEnded.call(this, touch, event);
    },

    onTouchBegan: function (touch: any, event: any) {
        for (var c = this; c != null; c = c.parent) {
            if (!c.isVisible())
                return false;
        }

        var touchResult = ScrollView.prototype.onTouchBegan.call(this, touch, event);

        if (this._touches.length === 1) {
            var index: any, point: any;

            point = this.getContainer().convertTouchToNodeSpace(touch);

            index = this._indexFromOffset(point);
            if (index === INVALID_INDEX)
                this._touchedCell = null;
            else
                this._touchedCell = this.cellAtIndex(index);

            if (this._touchedCell && this._tableViewDelegate !== null && this._tableViewDelegate.tableCellHighlight)
                this._tableViewDelegate.tableCellHighlight(this, this._touchedCell);
        } else if (this._touchedCell) {
            if (this._tableViewDelegate !== null && this._tableViewDelegate.tableCellUnhighlight)
                this._tableViewDelegate.tableCellUnhighlight(this, this._touchedCell);
            this._touchedCell = null;
        }

        return touchResult;
    },

    onTouchMoved: function (touch: any, event: any) {
        ScrollView.prototype.onTouchMoved.call(this, touch, event);

        if (this._touchedCell && this.isTouchMoved()) {
            if (this._tableViewDelegate !== null && this._tableViewDelegate.tableCellUnhighlight)
                this._tableViewDelegate.tableCellUnhighlight(this, this._touchedCell);
            this._touchedCell = null;
        }
    },

    onTouchCancelled: function (touch: any, event: any) {
        ScrollView.prototype.onTouchCancelled.call(this, touch, event);

        if (this._touchedCell) {
            if (this._tableViewDelegate !== null && this._tableViewDelegate.tableCellUnhighlight)
                this._tableViewDelegate.tableCellUnhighlight(this, this._touchedCell);
            this._touchedCell = null;
        }
    }
});

var _p = TableView.prototype;

/** @expose */
_p.dataSource;
defineGetterSetter(_p, "dataSource", _p.getDataSource, _p.setDataSource);
/** @expose */
_p.delegate;
defineGetterSetter(_p, "delegate", _p.getDelegate, _p.setDelegate);
/** @expose */
_p.verticalFillOrder;
defineGetterSetter(_p, "verticalFillOrder", _p.getVerticalFillOrder, _p.setVerticalFillOrder);

_p = null;

/**
 * An initialized table view object
 * @deprecated
 * @param dataSource - data source;
 * @param size - view size
 * @param {Node} [container] parent object for cells
 * @returns {TableView} table view
 */
TableView.create = function (dataSource: any, size: any, container: any) {
    return new TableView(dataSource, size, container);
};
