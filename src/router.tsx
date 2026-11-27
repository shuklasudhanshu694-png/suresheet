import { Navigate, Route, Routes } from 'react-router-dom';

import { AppShell } from '@app/layouts/AppShell';
import { ColumnConfirmation } from '@ui/features/columns/ColumnConfirmation';
import { ContractConfirmedScreen } from '@ui/features/confirmed/ContractConfirmedScreen';
import { HelpCenter } from '@ui/features/help/HelpCenter';
import { IssueReviewScreen } from '@ui/features/issues/IssueReviewScreen';
import { WelcomeScreen } from '@ui/features/onboarding/WelcomeScreen';
import { ExportScreen } from '@ui/features/preview/ExportScreen';
import { PreviewScreen } from '@ui/features/preview/PreviewScreen';
import { RecipeDetail } from '@ui/features/recipes/RecipeDetail';
import { RecipesList } from '@ui/features/recipes/RecipesList';
import { RunRecipeScreen } from '@ui/features/recipes/RunRecipeScreen';
import { Accessibility } from '@ui/features/settings/Accessibility';
import { Language } from '@ui/features/settings/Language';
import { PrivacySettings } from '@ui/features/settings/PrivacySettings';
import { StructureScreen } from '@ui/features/structure/StructureScreen';
import { ToolsHub } from '@ui/features/tools/toolsHub';
import { UploadScreen } from '@ui/features/upload/UploadScreen';

export function AppRoutes(): JSX.Element {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<WelcomeScreen />} />
        <Route path="/start" element={<WelcomeScreen />} />
        <Route path="/upload" element={<UploadScreen />} />
        <Route path="/structure" element={<StructureScreen />} />
        <Route path="/columns" element={<ColumnConfirmation />} />
        <Route path="/confirmed" element={<ContractConfirmedScreen />} />
        <Route path="/issues" element={<IssueReviewScreen />} />
        <Route path="/tools" element={<ToolsHub />} />
        <Route path="/preview" element={<PreviewScreen />} />
        <Route path="/export" element={<ExportScreen />} />
        <Route path="/recipes" element={<RecipesList />} />
        <Route path="/recipes/:id" element={<RecipeDetail />} />
        <Route path="/recipes/:id/run" element={<RunRecipeScreen />} />
        <Route path="/settings" element={<PrivacySettings />} />
        <Route path="/settings/privacy" element={<PrivacySettings />} />
        <Route path="/settings/accessibility" element={<Accessibility />} />
        <Route path="/settings/language" element={<Language />} />
        <Route path="/help" element={<HelpCenter />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
