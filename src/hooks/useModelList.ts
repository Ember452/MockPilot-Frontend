import { useState } from "react";
import { useAiModelsQuery } from "@/hooks/useAiModelsQuery";
import { useModelPreferencesQuery } from "@/hooks/useModelPreferencesQuery";
import type { AiProperty, ModelFeatureCode } from "@/types/ai";

/**
 * @param featureCode 可选功能编码；传入时用户绑定的功能默认模型参与默认选中。
 * 选中优先级：用户手选 > 会话原模型（initialModel） > 功能绑定模型 > models[0]
 */
export function useModelList(
  initialModel: AiProperty | null,
  featureCode?: ModelFeatureCode,
) {
  const { models } = useAiModelsQuery();
  const { getPreferredAiId } = useModelPreferencesQuery({
    enabled: featureCode !== undefined,
  });
  const [selectedModelId, setSelectedModelId] = useState<number | null>(
    () => initialModel?.id ?? null,
  );

  const selectedModel: AiProperty | null = (() => {
    if (models.length === 0) {
      return initialModel;
    }

    if (selectedModelId !== null) {
      const matchedBySelected = models.find(
        (item) => item.id === selectedModelId,
      );
      if (matchedBySelected) return matchedBySelected;
    }

    if (initialModel?.id !== undefined && initialModel?.id !== null) {
      const matchedByInitial = models.find(
        (item) => item.id === initialModel.id,
      );
      if (matchedByInitial) return matchedByInitial;
    }

    const preferredAiId = featureCode ? getPreferredAiId(featureCode) : null;
    if (preferredAiId !== null) {
      const matchedByPreference = models.find(
        (item) => item.id === preferredAiId,
      );
      if (matchedByPreference) return matchedByPreference;
    }

    return models[0];
  })();

  const setSelectedModel = (model: AiProperty) => {
    setSelectedModelId(model.id);
  };

  return {
    models,
    selectedModel,
    setSelectedModel,
  };
}
