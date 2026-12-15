export type MapyRegionalStructureItem = {
  type: string;
  name: string;
  isoCode?: string;
};

export type MapySuggestItem = {
  name: string;
  location?: string;
  type?: string;
  zip?: string;
  regionalStructure?: MapyRegionalStructureItem[];
};