"use client";

/* Timeline version for frontend static WordPress Plugin */

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  TreePine,
  List,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Users,
  TriangleExclamationPoint,
  ClipboardClock,
} from "lucide-react";

import DOMPurify from "dompurify";

import TimelineSkeleton from "./TimelineSkeleton";

export default function Timeline({
  items = [],
  isLoading = false,
  className = "",
  selectedYear,
  onYearChange,
  startYear = 2020,
  currentYear = 2026,
}) {
  // States for view, filter and scroll position
  const [viewMode, setViewMode] = useState("timeline"); // "timeline" | "listsingle" | "listview"
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showOnlyImportant, setShowOnlyImportant] = useState(false);

  // states for navigation on horizontal timelines
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const trackRef = useRef(null);
  const containerRef = useRef(null);

  // Beim Jahreswechsel Kategorie zurücksetzen und Scroll-Position resetten
  const handleYearChange = (newYear) => {
    if (!onYearChange || newYear < startYear || newYear > currentYear) return;
    setSelectedCategory("all");
    onYearChange(newYear);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  };

  // 1. Dynamische Kategorien aus den items extrahieren (ohne Duplikate)
  const categories = React.useMemo(() => {
    const map = new Map();
    items.forEach((item) => {
      if (item.category && item.category.id) {
        map.set(item.category.id, {
          id: item.category.id,
          title: item.category.title || item.category.id,
        });
      }
    });
    return Array.from(map.values());
  }, [items]);

  // Filter logic (vergleicht anhand der Kategorie-ID)
  const filteredItems = items.filter((item) => {
    const matchesCategory =
      selectedCategory === "all" ||
      String(item.category?.id) === String(selectedCategory);
    const matchesImportant = !showOnlyImportant || item.isImportant;
    return matchesCategory && matchesImportant;
  });

  // Horizontal scrolling
  const updateScrollButtons = useCallback(() => {
    if (!trackRef.current || viewMode !== "timeline") return;
    const { scrollLeft, scrollWidth, clientWidth } = trackRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  }, [viewMode]);

  useEffect(() => {
    updateScrollButtons();
    const handleResize = () => updateScrollButtons();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [updateScrollButtons, filteredItems, isLoading]);

  const handleScroll = (direction) => {
    if (!trackRef.current) return;
    const { scrollLeft, clientWidth, scrollWidth } = trackRef.current;
    const step = clientWidth * 0.75;

    if (direction === "start") {
      trackRef.current.scrollTo({ left: 0, behavior: "smooth" });
    } else if (direction === "prev") {
      trackRef.current.scrollTo({ left: Math.max(0, scrollLeft - step), behavior: "smooth" });
    } else if (direction === "next") {
      trackRef.current.scrollTo({ left: Math.min(scrollWidth, scrollLeft + step), behavior: "smooth" });
    } else if (direction === "end") {
      trackRef.current.scrollTo({ left: scrollWidth, behavior: "smooth" });
    }
    setTimeout(updateScrollButtons, 300);
  };

  // Badge-Farben Mapping
  const getBadgeStyle = (category) => {
    if (!category) return {};
    return {
      color: category.txtcolor || "#fff",
      backgroundColor: category.bgcolor || "#000",
    };
  };

  const canGoPrevYear = selectedYear > startYear;
  const canGoNextYear = selectedYear < currentYear;

  return (
    <div className={`w-full ${className}`}>
      {/* Filter- & controlboard top side */}
      <div className="flex flex-col md:flex-row items-center justify-center md:justify-between gap-3 my-3 mx-4">
        {/* Dropdown & Checkbox */}
        <div
          id="dimb-timeline-controls-top"
          className={`flex items-center gap-3 flex-wrap ${
            viewMode === "timeline" ? "md:opacity-90" : ""
          }`}
        >
          {/* Jahres-Navigation */}
          {typeof selectedYear === "number" && onYearChange && (
            <div
              className="inline-flex items-center rounded-lg shadow-sm border-2 border-dimb-dgrey-300 dark:border-dimb-dgrey-700 bg-white dark:bg-dimb-dgrey-900 overflow-hidden"
              role="group"
              aria-label="Jahr auswählen"
            >
              <button
                type="button"
                onClick={() => handleYearChange(selectedYear - 1)}
                disabled={!canGoPrevYear || isLoading}
                className={`px-2.5 py-2 flex items-center justify-center transition-colors border-r border-dimb-dgrey-300 dark:border-dimb-dgrey-700 ${
                  !canGoPrevYear || isLoading
                    ? "opacity-40 cursor-not-allowed text-dimb-dgrey-400"
                    : "hover:bg-dimb-dgrey-100 dark:hover:bg-dimb-dgrey-800 text-dimb-dgrey-700 dark:text-dimb-lgrey-200"
                }`}
                title="Vorheriges Jahr"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="px-3.5 py-1.5 text-sm font-bold text-dimb-dgrey-800 dark:text-dimb-lgrey-100 tabular-nums select-none">
                {selectedYear}
              </span>
              <button
                type="button"
                onClick={() => handleYearChange(selectedYear + 1)}
                disabled={!canGoNextYear || isLoading}
                className={`px-2.5 py-2 flex items-center justify-center transition-colors border-l border-dimb-dgrey-300 dark:border-dimb-dgrey-700 ${
                  !canGoNextYear || isLoading
                    ? "opacity-40 cursor-not-allowed text-dimb-dgrey-400"
                    : "hover:bg-dimb-dgrey-100 dark:hover:bg-dimb-dgrey-800 text-dimb-dgrey-700 dark:text-dimb-lgrey-200"
                }`}
                title="Nächstes Jahr"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}

          <div className="flex items-center border-2 border-dimb-dgrey-300 dark:border-dimb-dgrey-700 rounded-lg bg-white dark:bg-dimb-dgrey-900 p-1 shadow-sm">
            <span className="px-3 text-sm text-dimb-dgrey-500 dark:text-dimb-lgrey-100 font-medium hidden md:inline">
              Nach Kategorien filtern
            </span>
            <select
              className="form-select bg-transparent border-0 text-sm focus:ring-0 py-1.5 px-2 text-dimb-dgrey-800 dark:text-dimb-lgrey-200 cursor-pointer"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter event categories"
            >
              <option value="all">Alle anzeigen</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.title}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-dimb-dgrey-900 border-2 border-dimb-dgrey-300 dark:border-dimb-dgrey-700 rounded-lg shadow-sm cursor-pointer text-sm text-dimb-dgrey-700 dark:text-dimb-lgrey-200">
            <input
              type="checkbox"
              className="rounded border-dimb-dgrey-300 text-dimb-purple-600 focus:ring-dimb-purple-500 w-4 h-4"
              checked={showOnlyImportant}
              onChange={(e) => setShowOnlyImportant(e.target.checked)}
            />
            <span className="hidden lg:inline">Nur wichtige Termine anzeigen</span>
            <span className="lg:hidden"><TriangleExclamationPoint className="w-5 h-5"/></span>
          </label>
        </div>

        {/* Change view Buttons */}
        <div
          className="hidden md:flex btn-group rounded-lg shadow-sm overflow-hidden border-2 border-dimb-dgrey-300 dark:border-dimb-dgrey-700 bg-white dark:bg-dimb-dgrey-900"
          role="group"
        >
          <button
            type="button"
            onClick={() => setViewMode("timeline")}
            disabled={viewMode === "timeline"}
            className={`px-3 py-2 flex items-center justify-center transition-colors ${
              viewMode === "timeline"
                ? "bg-dimb-lgrey-100 dark:bg-dimb-dgrey-800 text-dimb-purple-100 cursor-not-allowed"
                : "hover:bg-dimb-dgrey-50 dark:hover:bg-dimb-dgrey-800 text-dimb-dgrey-700 dark:text-dimb-lgrey-200"
            }`}
            title="Timeline"
          >
            <TreePine className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("listsingle")}
            disabled={viewMode === "listsingle"}
            className={`px-3 py-2 flex items-center justify-center border-x border-zinc-300 dark:border-zinc-700 transition-colors ${
              viewMode === "listsingle"
                ? "bg-dimb-lgrey-100 dark:bg-dimb-dgrey-800 text-dimb-purple-100 cursor-not-allowed"
                : "hover:bg-dimb-dgrey-50 dark:hover:bg-dimb-dgrey-800 text-dimb-dgrey-700 dark:text-dimb-lgrey-200"
            }`}
            title="List view"
          >
            <List className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("listview")}
            disabled={viewMode === "listview"}
            className={`px-3 py-2 flex items-center justify-center transition-colors ${
              viewMode === "listview"
                ? "bg-dimb-lgrey-100 dark:bg-dimb-dgrey-800 text-dimb-purple-100 cursor-not-allowed"
                : "hover:bg-dimb-dgrey-50 dark:hover:bg-dimb-dgrey-800 text-dimb-dgrey-700 dark:text-dimb-lgrey-200"
            }`}
            title="Grid view"
          >
            <LayoutGrid className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main section */}
      <section
        ref={containerRef}
        className={`alignfull border-r-0 border-l-0 py-3 mb-3 bg-zinc-50 dark:bg-zinc-900/50 border-2 border-zinc-200 dark:border-zinc-800 overflow-hidden transition-all ${
          viewMode === "timeline"
            ? "overflow-x-auto whitespace-nowrap scrollbar-none"
            : "p-4"
        }`}
      >
        <ul
          ref={trackRef}
          onScroll={updateScrollButtons}
          className={`list-none m-0 p-0 ${
            viewMode === "timeline"
              ? "flex flex-row gap-6 px-6 items-center overflow-x-auto py-2 scroll-smooth"
              : viewMode === "listview"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full"
              : "flex flex-col gap-4 w-full"
          }`}
        >
          {isLoading ? (
            <TimelineSkeleton count={4} isTimelineView={viewMode === "timeline"} />
          ) : filteredItems.length === 0 ? (
            <li className="w-full text-center py-8 text-zinc-500 italic">
              Keine Einträge für diesen Filter gefunden.
            </li>
          ) : (
            filteredItems.map((item) => (
              <li
                key={item.id}
                className={`${
                  viewMode === "timeline" ? "flex-shrink-0 w-80 md:w-96" : "w-full"
                } my-1 md:my-0`}
              >
                <div
                  className={`min-h-[180px] p-4 md:p-5 border-2 transition-all bg-white dark:bg-zinc-900 shadow-md hover:shadow-sm ${
                    item.isImportant
                      ? "border-dimb-orange-500/50 ring-1 ring-dimb-orange-500/20 ig-important"
                      : "border-dimb-dgrey-400 dark:border-dimb-dgrey-800"
                  } ig-${item.category?.title?.toLowerCase() || ""}`}
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="font-bold text-dimb-dgrey-900 dark:text-dimb-dgrey-100 text-sm md:text-base">
                      {item.date}
                    </span>
                    <div className="flex gap-2">
                      {item.persons && (
                        <span
                          className="text-xs px-2.5 py-1 rounded-full font-medium bg-dimb-lblue-100 text-dimb-lblue-800 dark:bg-dimb-lblue-900/30 dark:text-dimb-lblue-300"
                          style={
                            item.categoryColor
                              ? {
                                  backgroundColor: DOMPurify.sanitize(item.categoryColor),
                                  color: DOMPurify.sanitize(item.categoryTextColor) || "#fff",
                                }
                              : undefined
                          }
                        >
                          <span className="flex gap-1 items-center">
                            <Users className="w-4 h-4" />
                            {DOMPurify.sanitize(String(item.persons))}
                          </span>
                        </span>
                      )}
                      {item.hours && (
                        <span
                          className="text-xs px-2.5 py-1 rounded-full font-medium bg-dimb-dblue-100 text-dimb-lgrey-100 dark:bg-dimb-dblue-200/30 dark:text-dimb-lgrey-100"
                          style={
                            item.categoryColor
                              ? {
                                  backgroundColor: DOMPurify.sanitize(item.categoryColor),
                                  color: DOMPurify.sanitize(item.categoryTextColor) || "#fff",
                                }
                              : undefined
                          }
                        >
                          <span className="flex gap-1 items-center">
                            <ClipboardClock className="w-4 h-4" />
                            {DOMPurify.sanitize(String(item.hours))}
                          </span>
                        </span>
                      )}
                      {item.category && (
                        <span
                          className="text-xs px-2.5 py-1 rounded-full font-medium"
                          style={getBadgeStyle(item.category)}
                        >
                          {DOMPurify.sanitize(item.category.title) ||
                            DOMPurify.sanitize(item.category.id)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-dimb-dgrey-600 dark:text-dimb-lgrey-100 text-sm space-y-2 whitespace-normal">
                    {item.content}
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </section>

      {/* Navigation arrows */}
      {viewMode === "timeline" && (
        <div className="arrows flex justify-center mb-3">
          <div
            className="inline-flex rounded-lg shadow-sm border-2 border-dimb-dgrey-300 dark:border-dimb-dgrey-700 bg-white dark:bg-dimb-dgrey-900 overflow-hidden"
            role="group"
          >
            <button
              type="button"
              onClick={() => handleScroll("start")}
              disabled={!canScrollLeft}
              className={`px-3.5 py-2 flex items-center justify-center transition-colors border-r border-dimb-dgrey-300 dark:border-dimb-dgrey-700 ${
                !canScrollLeft
                  ? "opacity-40 cursor-not-allowed text-dimb-dgrey-400"
                  : "hover:bg-dimb-dgrey-100 dark:hover:bg-dimb-dgrey-800 text-dimb-dgrey-700 dark:text-dimb-lgrey-200"
              }`}
              title="Start"
            >
              <ChevronsLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleScroll("prev")}
              disabled={!canScrollLeft}
              className={`px-3.5 py-2 flex items-center justify-center transition-colors border-r border-dimb-dgrey-300 dark:border-dimb-dgrey-700 ${
                !canScrollLeft
                  ? "opacity-40 cursor-not-allowed text-dimb-dgrey-400"
                  : "hover:bg-dimb-dgrey-100 dark:hover:bg-dimb-dgrey-800 text-dimb-dgrey-700 dark:text-dimb-lgrey-200"
              }`}
              title="Previous"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleScroll("next")}
              disabled={!canScrollRight}
              className={`px-3.5 py-2 flex items-center justify-center transition-colors border-r border-dimb-dgrey-300 dark:border-dimb-dgrey-700 ${
                !canScrollRight
                  ? "opacity-40 cursor-not-allowed text-zinc-400"
                  : "hover:bg-dimb-dgrey-100 dark:hover:bg-dimb-dgrey-800 text-dimb-dgrey-700 dark:text-dimb-lgrey-200"
              }`}
              title="Next"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleScroll("end")}
              disabled={!canScrollRight}
              className={`px-3.5 py-2 flex items-center justify-center transition-colors ${
                !canScrollRight
                  ? "opacity-40 cursor-not-allowed text-dimb-dgrey-400"
                  : "hover:bg-dimb-dgrey-100 dark:hover:bg-dimb-dgrey-800 text-dimb-dgrey-700 dark:text-dimb-lgrey-200"
              }`}
              title="End"
            >
              <ChevronsRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}