import { useCallback, useEffect, useRef, useState } from "react";

export interface DynamicPageSizeOptions {
  rowHeight: number;
  reservedHeight?: number;
  safetyRows?: number;
  minRows?: number;
  defaultRows?: number;
  onResize?: (newPageSize: number) => void;
}

export function useDynamicPageSize({
  rowHeight,
  reservedHeight = 390,
  safetyRows = 1,
  minRows = 1,
  defaultRows,
  onResize,
}: DynamicPageSizeOptions): number {
  const calculatePageSize = useCallback(() => {
    if (typeof window === "undefined") {
      return defaultRows ?? minRows;
    }

    const availableHeight = window.innerHeight - reservedHeight;
    const calculatedRows = Math.floor(availableHeight / rowHeight);

    return Math.max(minRows, calculatedRows - safetyRows);
  }, [rowHeight, reservedHeight, safetyRows, minRows, defaultRows]);

  const [pageSize, setPageSize] = useState<number>(calculatePageSize);
  const onResizeRef = useRef(onResize);

  useEffect(() => {
    onResizeRef.current = onResize;
  }, [onResize]);

  useEffect(() => {
    const handleResize = () => {
      const nextPageSize = calculatePageSize();

      setPageSize((currentPageSize) =>
        currentPageSize === nextPageSize ? currentPageSize : nextPageSize
      );

      onResizeRef.current?.(nextPageSize);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [calculatePageSize]);

  return pageSize;
}
