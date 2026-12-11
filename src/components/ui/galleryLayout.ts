export interface BentoTileLayout {
  gridClass: string;
  isFeatured: boolean;
  isWide: boolean;
}

/**
 * Computes zero-gap responsive grid container classes for the gallery-4 bento mosaic.
 */
export function getBentoContainerClass(total: number): string {
  if (total <= 1) {
    return 'grid grid-cols-1 gap-3';
  }
  if (total === 2) {
    return 'grid grid-cols-1 md:grid-cols-2 gap-3 lg:min-h-[460px]';
  }
  if (total === 3) {
    return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2 gap-3 lg:aspect-[16/9]';
  }
  if (total === 4 || total === 5) {
    return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2 gap-3 lg:aspect-[16/9]';
  }
  return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[255px] gap-3';
}

/**
 * Computes exact tile span classes for index within a bento gallery of length `total`
 * so desktop layouts remain asymmetrically weighted with zero empty gaps.
 *
 * - 4 items: [0]=2x2, [1]=2x1, [2]=1x1, [3]=1x1  (8/8 cells filled)
 * - 5 items: [0]=2x2, [1..4]=1x1                  (8/8 cells filled — exact gallery-4)
 * - 3 items: [0]=2x2, [1]=2x1, [2]=2x1            (8/8 cells filled)
 */
export function getBentoTileLayout(index: number, total: number): BentoTileLayout {
  if (total <= 1) {
    return {
      gridClass: 'min-h-[340px] lg:min-h-[460px]',
      isFeatured: true,
      isWide: true,
    };
  }

  if (total === 2) {
    return {
      gridClass: 'min-h-[300px] lg:min-h-0',
      isFeatured: index === 0,
      isWide: false,
    };
  }

  if (total === 3) {
    if (index === 0) {
      return {
        gridClass: 'sm:col-span-2 lg:col-span-2 lg:row-span-2 min-h-[300px] lg:min-h-0',
        isFeatured: true,
        isWide: false,
      };
    }
    return {
      gridClass: 'lg:col-span-2 lg:row-span-1 min-h-[240px] lg:min-h-0',
      isFeatured: false,
      isWide: true,
    };
  }

  if (total === 4) {
    if (index === 0) {
      return {
        gridClass: 'sm:col-span-2 lg:col-span-2 lg:row-span-2 min-h-[320px] lg:min-h-0',
        isFeatured: true,
        isWide: false,
      };
    }
    if (index === 1) {
      return {
        gridClass: 'sm:col-span-2 lg:col-span-2 lg:row-span-1 min-h-[250px] lg:min-h-0',
        isFeatured: false,
        isWide: true,
      };
    }
    return {
      gridClass: 'lg:col-span-1 lg:row-span-1 min-h-[250px] lg:min-h-0',
      isFeatured: false,
      isWide: false,
    };
  }

  // 5+ items: exact gallery-4 featured 2x2 lead tile followed by 1x1 tiles
  if (index === 0) {
    return {
      gridClass: 'sm:col-span-2 lg:col-span-2 lg:row-span-2 min-h-[320px] lg:min-h-0',
      isFeatured: true,
      isWide: false,
    };
  }

  return {
    gridClass: 'lg:col-span-1 lg:row-span-1 min-h-[240px] lg:min-h-0',
    isFeatured: false,
    isWide: false,
  };
}
