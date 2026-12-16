import { Product } from "../../../Types/Interface/IProduct";
import { DropdownOptions } from "../../../Types/Interface/DropDown";
import { Tenant } from "../../../Types/Interface/ITenant";

export interface StorefrontEngineProps {
  tenant?: Tenant | null;
  products: Product[];
  loading: boolean;
  searchTerm: string;
  onCardClick: (product: Product) => void;
  onRequireLogin: () => void;
  dropdownOptions?: DropdownOptions;
}
