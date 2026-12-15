import React, { forwardRef, useCallback, useRef } from 'react';
import { View } from 'react-native';
import type { ActionSheetRef } from 'react-native-actions-sheet';

import ActionSheetThemed from '@/components/ActionSheetThemed';
import SheetNavRow from '@/components/shared/SheetNavRow';
import Icon from '@/components/Icon';
import { useTranslation } from '@/hooks/useTranslation';

type Props = {
  onRemove: () => void;
};

/** Zjednodušená parita `ShopCartLineActionsPopover` — množství 1, tap na −. */
const ShopCartLineActionsSheet = forwardRef<ActionSheetRef, Props>(function ShopCartLineActionsSheet(
  { onRemove },
  ref
) {
  const { t } = useTranslation();
  const innerRef = useRef<ActionSheetRef | null>(null);

  const setRef = useCallback(
    (node: ActionSheetRef | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref != null) (ref as React.MutableRefObject<ActionSheetRef | null>).current = node;
    },
    [ref]
  );

  const hideAndRemove = () => {
    innerRef.current?.hide();
    onRemove();
  };

  return (
    <ActionSheetThemed ref={setRef} fitContent gestureEnabled>
      <View className="gap-1 px-global pb-8 pt-2">
        <SheetNavRow
          label={t('shopCartRemoveLine')}
          icon={<Icon name="Trash2" size={16} strokeWidth={1.5} className="opacity-80" />}
          onPress={hideAndRemove}
        />
      </View>
    </ActionSheetThemed>
  );
});

export default ShopCartLineActionsSheet;