import type { IconBaseProps, IconType } from "react-icons";
import {
  PiArrowLeftBold,
  PiArrowRightBold,
  PiArrowsClockwiseDuotone,
  PiArrowsDownUpDuotone,
  PiBellRingingDuotone,
  PiBuildingsDuotone,
  PiChartBarDuotone,
  PiCheckCircleDuotone,
  PiClipboardTextDuotone,
  PiCreditCardDuotone,
  PiFileTextDuotone,
  PiFunnelXDuotone,
  PiImageDuotone,
  PiKeyDuotone,
  PiListBold,
  PiMagnifyingGlassDuotone,
  PiPackageDuotone,
  PiPlusBold,
  PiProhibitDuotone,
  PiShieldCheckDuotone,
  PiSignOutDuotone,
  PiSparkleDuotone,
  PiSquaresFourDuotone,
  PiStackDuotone,
  PiStarDuotone,
  PiTagDuotone,
  PiTrashDuotone,
  PiTrendUpDuotone,
  PiUploadSimpleDuotone,
  PiUsersThreeDuotone,
  PiWarningDuotone,
  PiXBold,
} from "react-icons/pi";

export type AppIconProps = IconBaseProps;

function renderIcon(
  Icon: IconType,
  { className = "h-4 w-4", ...props }: AppIconProps,
) {
  return <Icon aria-hidden="true" className={className} {...props} />;
}

export function LayoutGridIcon(props: AppIconProps) {
  return renderIcon(PiSquaresFourDuotone, props);
}

export function PackageIcon(props: AppIconProps) {
  return renderIcon(PiPackageDuotone, props);
}

export function SearchIcon(props: AppIconProps) {
  return renderIcon(PiMagnifyingGlassDuotone, props);
}

export function RefreshIcon(props: AppIconProps) {
  return renderIcon(PiArrowsClockwiseDuotone, props);
}

export function PlusIcon(props: AppIconProps) {
  return renderIcon(PiPlusBold, props);
}

export function CheckCircleIcon(props: AppIconProps) {
  return renderIcon(PiCheckCircleDuotone, props);
}

export function AlertTriangleIcon(props: AppIconProps) {
  return renderIcon(PiWarningDuotone, props);
}

export function BanIcon(props: AppIconProps) {
  return renderIcon(PiProhibitDuotone, props);
}

export function FilterXIcon(props: AppIconProps) {
  return renderIcon(PiFunnelXDuotone, props);
}

export function ShieldIcon(props: AppIconProps) {
  return renderIcon(PiShieldCheckDuotone, props);
}

export function BuildingIcon(props: AppIconProps) {
  return renderIcon(PiBuildingsDuotone, props);
}

export function LogOutIcon(props: AppIconProps) {
  return renderIcon(PiSignOutDuotone, props);
}

export function BellIcon(props: AppIconProps) {
  return renderIcon(PiBellRingingDuotone, props);
}

export function MenuIcon(props: AppIconProps) {
  return renderIcon(PiListBold, props);
}

export function XIcon(props: AppIconProps) {
  return renderIcon(PiXBold, props);
}

export function ArrowRightIcon(props: AppIconProps) {
  return renderIcon(PiArrowRightBold, props);
}

export function SparklesIcon(props: AppIconProps) {
  return renderIcon(PiSparkleDuotone, props);
}

export function UploadIcon(props: AppIconProps) {
  return renderIcon(PiUploadSimpleDuotone, props);
}

export function TrashIcon(props: AppIconProps) {
  return renderIcon(PiTrashDuotone, props);
}

export function ImageIcon(props: AppIconProps) {
  return renderIcon(PiImageDuotone, props);
}

export function StarIcon(props: AppIconProps) {
  return renderIcon(PiStarDuotone, props);
}

export function ArrowLeftIcon(props: AppIconProps) {
  return renderIcon(PiArrowLeftBold, props);
}

export function ArrowUpDownIcon(props: AppIconProps) {
  return renderIcon(PiArrowsDownUpDuotone, props);
}

export function ClipboardListIcon(props: AppIconProps) {
  return renderIcon(PiClipboardTextDuotone, props);
}

export function BarChartIcon(props: AppIconProps) {
  return renderIcon(PiChartBarDuotone, props);
}

export function FileTextIcon(props: AppIconProps) {
  return renderIcon(PiFileTextDuotone, props);
}

export function UsersIcon(props: AppIconProps) {
  return renderIcon(PiUsersThreeDuotone, props);
}

export function KeyIcon(props: AppIconProps) {
  return renderIcon(PiKeyDuotone, props);
}

export function CreditCardIcon(props: AppIconProps) {
  return renderIcon(PiCreditCardDuotone, props);
}

export function TrendingUpIcon(props: AppIconProps) {
  return renderIcon(PiTrendUpDuotone, props);
}

export function TagIcon(props: AppIconProps) {
  return renderIcon(PiTagDuotone, props);
}

export function LayersIcon(props: AppIconProps) {
  return renderIcon(PiStackDuotone, props);
}
