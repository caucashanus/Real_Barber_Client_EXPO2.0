import React from 'react';

import EmployeeStoryViewer, {
  type EmployeeStoryViewerAuthor,
} from '@/components/employee/stories/EmployeeStoryViewer';
import type { Locale } from '@/contexts/LanguageContext';
import { barberDetailHref } from '@/constants/profileDetailRoutes';
import { useTranslation } from '@/hooks/useTranslation';
import type { EmployeeStoryViewerItem } from '@/utils/employeeStories';

export type HomeStoryViewerAuthor = EmployeeStoryViewerAuthor;

type Props = {
  visible: boolean;
  author: HomeStoryViewerAuthor | null;
  stories: EmployeeStoryViewerItem[];
  storyIndex: number;
  locale: Locale;
  awaitingChain?: boolean;
  onClose: () => void;
  onStoryIndexChange: (index: number) => void;
  onStoriesExhausted?: () => void;
};

export default function HomeStoryViewerModal({
  visible,
  author,
  stories,
  storyIndex,
  locale,
  awaitingChain,
  onClose,
  onStoryIndexChange,
  onStoriesExhausted,
}: Props) {
  const { t } = useTranslation();

  const viewerAuthor =
    author == null
      ? null
      : {
          ...author,
          profileHref: barberDetailHref(author.employeeId),
        };

  return (
    <EmployeeStoryViewer
      visible={visible}
      stories={stories}
      storyIndex={storyIndex}
      locale={locale}
      author={viewerAuthor}
      awaitingChain={awaitingChain}
      onClose={onClose}
      onStoryIndexChange={onStoryIndexChange}
      onStoriesExhausted={onStoriesExhausted}
      t={t}
    />
  );
}