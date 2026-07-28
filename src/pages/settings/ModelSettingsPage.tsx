import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Cpu,
  Loader2,
  Pencil,
  PlugZap,
  Plus,
  Power,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { aiService } from "@/services/aiService";
import {
  MODEL_PREFERENCES_QUERY_PREFIX,
  useModelPreferencesQuery,
} from "@/hooks/useModelPreferencesQuery";
import type {
  AiProperty,
  AiPropertySaveParams,
  ModelFeatureCode,
  SaveModelPreferenceParams,
} from "@/types/ai";
import { cn } from "@/lib/utils";

const MODEL_SETTINGS_QUERY_KEY = ["model-settings"] as const;
// 与 useAiModelsQuery 的 queryKey 前缀保持一致，变更后让聊天页模型下拉自动刷新
const AI_MODELS_QUERY_PREFIX = ["ai-models"] as const;

const AI_TYPE_OPTIONS = [
  { value: "openai", label: "OpenAI 兼容" },
  { value: "doubao", label: "豆包（火山方舟）" },
  { value: "spark", label: "讯飞星火" },
  { value: "deepseek", label: "DeepSeek" },
  { value: "other", label: "其他" },
] as const;

// 功能级默认模型绑定的三个功能
const FEATURE_ROWS: {
  code: ModelFeatureCode;
  label: string;
  description: string;
}[] = [
  { code: "chat", label: "AI 对话", description: "普通聊天默认使用的模型" },
  { code: "kb_chat", label: "知识库对话", description: "知识库问答默认使用的模型" },
  { code: "review", label: "复习生成", description: "面试后提取弱项复习清单的模型" },
];

type FormState = {
  id?: number;
  aiName: string;
  aiType: string;
  apiUrl: string;
  modelName: string;
  apiKey: string;
  maxTokens: string;
};

const EMPTY_FORM: FormState = {
  aiName: "",
  aiType: "openai",
  apiUrl: "",
  modelName: "",
  apiKey: "",
  maxTokens: "",
};

const toErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "操作失败，请稍后重试";

const buildSaveParams = (form: FormState): AiPropertySaveParams => ({
  id: form.id,
  aiName: form.aiName.trim(),
  aiType: form.aiType,
  apiUrl: form.apiUrl.trim() || undefined,
  modelName: form.modelName.trim() || undefined,
  apiKey: form.apiKey.trim() || undefined,
  maxTokens: form.maxTokens.trim() ? Number(form.maxTokens.trim()) : undefined,
});

export default function ModelSettingsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: MODEL_SETTINGS_QUERY_KEY,
    queryFn: async () => {
      const response = await aiService.getAiProperties();
      return response?.records ?? [];
    },
  });

  const models = useMemo(() => data ?? [], [data]);
  const systemModels = useMemo(
    () => models.filter((model) => !model.ownerUsername),
    [models],
  );
  const myModels = useMemo(
    () => models.filter((model) => Boolean(model.ownerUsername)),
    [models],
  );

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AiProperty | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [listError, setListError] = useState("");
  const [preferenceError, setPreferenceError] = useState("");
  const [savingFeature, setSavingFeature] = useState<ModelFeatureCode | null>(
    null,
  );

  const { preferences } = useModelPreferencesQuery();
  const enabledModels = useMemo(
    () => models.filter((model) => model.isEnabled === 1),
    [models],
  );

  const isEditing = form.id !== undefined;

  const invalidateModels = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: MODEL_SETTINGS_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: AI_MODELS_QUERY_PREFIX }),
    ]);
  };

  const saveMutation = useMutation({
    mutationFn: async (params: AiPropertySaveParams) => {
      if (params.id !== undefined) {
        await aiService.updateAiProperty(params);
      } else {
        await aiService.createAiProperty(params);
      }
    },
    onSuccess: async () => {
      setFormOpen(false);
      await invalidateModels();
    },
    onError: (error) => setFormError(toErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => aiService.deleteAiProperty(id),
    onSuccess: async () => {
      setDeleteTarget(null);
      await invalidateModels();
    },
    onError: (error) => setDeleteError(toErrorMessage(error)),
  });

  const testMutation = useMutation({
    mutationFn: (params: AiPropertySaveParams) =>
      aiService.testAiPropertyConnection(params),
    onSuccess: (message) =>
      setTestResult({ ok: true, message: message || "连接成功" }),
    onError: (error) => setTestResult({ ok: false, message: toErrorMessage(error) }),
  });

  const preferenceMutation = useMutation({
    mutationFn: (params: SaveModelPreferenceParams) =>
      aiService.saveModelPreference(params),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: MODEL_PREFERENCES_QUERY_PREFIX,
      });
    },
    onError: (error) => setPreferenceError(toErrorMessage(error)),
    onSettled: () => setSavingFeature(null),
  });

  const handlePreferenceChange = (
    featureCode: ModelFeatureCode,
    value: string,
  ) => {
    setPreferenceError("");
    setSavingFeature(featureCode);
    preferenceMutation.mutate({
      featureCode,
      aiId: value ? Number(value) : null,
    });
  };

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setFormError("");
    setTestResult(null);
    setFormOpen(true);
  };

  const openEdit = (model: AiProperty) => {
    setForm({
      id: model.id,
      aiName: model.aiName ?? "",
      aiType: model.aiType ?? "openai",
      apiUrl: model.apiUrl ?? "",
      modelName: model.modelName ?? "",
      apiKey: "",
      maxTokens: model.maxTokens != null ? String(model.maxTokens) : "",
    });
    setFormError("");
    setTestResult(null);
    setFormOpen(true);
  };

  const validateForm = (requireKey: boolean) => {
    if (!form.aiName.trim()) return "请填写模型名称";
    if (!form.modelName.trim()) return "请填写模型标识（modelName）";
    if (requireKey && !form.apiKey.trim()) return "请填写 API Key";
    if (form.maxTokens.trim() && !/^\d+$/.test(form.maxTokens.trim())) {
      return "maxTokens 需为正整数";
    }
    return "";
  };

  const handleSave = () => {
    const message = validateForm(!isEditing);
    if (message) {
      setFormError(message);
      return;
    }
    setFormError("");
    saveMutation.mutate(buildSaveParams(form));
  };

  const handleTest = () => {
    // 编辑时未重新输入 Key 无法在前端测试（已存 Key 不回传）
    const message = validateForm(true);
    if (message) {
      setFormError(message);
      return;
    }
    setFormError("");
    setTestResult(null);
    testMutation.mutate(buildSaveParams(form));
  };

  const handleToggle = async (model: AiProperty) => {
    if (togglingId !== null) return;
    setListError("");
    setTogglingId(model.id);
    try {
      await aiService.toggleAiPropertyStatus(
        model.id,
        model.isEnabled === 1 ? 0 : 1,
      );
      await invalidateModels();
    } catch (error) {
      setListError(toErrorMessage(error));
    } finally {
      setTogglingId(null);
    }
  };

  const renderModelRow = (model: AiProperty, readonly: boolean) => {
    const enabled = model.isEnabled === 1;
    return (
      <div
        key={model.id}
        className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-900/30">
          <Cpu className="h-[18px] w-[18px] text-indigo-500 dark:text-indigo-400" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className="truncate text-sm font-medium text-slate-800 dark:text-slate-200"
              title={model.aiName}
            >
              {model.aiName}
            </span>
            {readonly ? (
              <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500 dark:bg-white/10 dark:text-slate-400">
                系统
              </span>
            ) : (
              <span className="shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] text-indigo-500 dark:bg-indigo-900/30 dark:text-indigo-300">
                我的
              </span>
            )}
            <span
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-[11px]",
                enabled
                  ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                  : "bg-slate-100 text-slate-400 dark:bg-white/10 dark:text-slate-500",
              )}
            >
              {enabled ? "已启用" : "已停用"}
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-slate-400 dark:text-slate-500">
            {model.aiType}
            {model.modelName ? ` · ${model.modelName}` : ""}
            {model.apiUrl ? ` · ${model.apiUrl}` : ""}
          </p>
        </div>
        {!readonly && (
          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              title={enabled ? "停用" : "启用"}
              disabled={togglingId === model.id}
              onClick={() => void handleToggle(model)}
            >
              {togglingId === model.id ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Power className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              title="编辑"
              onClick={() => openEdit(model)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-400 hover:text-red-500 dark:hover:text-red-400"
              title="删除"
              onClick={() => {
                setDeleteError("");
                setDeleteTarget(model);
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    );
  };

  const renderPreferenceRow = (feature: (typeof FEATURE_ROWS)[number]) => {
    const bound = preferences.find(
      (item) => item.featureCode === feature.code,
    );
    const boundInList = bound
      ? enabledModels.some((model) => model.id === bound.aiId)
      : false;
    return (
      <div
        key={feature.code}
        className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 dark:bg-violet-900/30">
          <SlidersHorizontal className="h-[18px] w-[18px] text-violet-500 dark:text-violet-400" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            {feature.label}
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-400 dark:text-slate-500">
            {feature.description}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {savingFeature === feature.code && (
            <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
          )}
          <select
            aria-label={`${feature.label}默认模型`}
            value={bound ? String(bound.aiId) : ""}
            disabled={savingFeature !== null}
            onChange={(e) => handlePreferenceChange(feature.code, e.target.value)}
            className="flex h-9 w-56 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:bg-card"
          >
            <option value="">平台默认</option>
            {bound && !boundInList && (
              <option value={String(bound.aiId)}>
                {bound.aiName ?? "已失效模型"}（不可用，将回退平台默认）
              </option>
            )}
            {enabledModels.map((model) => (
              <option key={model.id} value={String(model.id)}>
                {model.aiName}（{model.ownerUsername ? "我的" : "系统"}）
              </option>
            ))}
          </select>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-100">
              模型设置
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              添加自己的 API Key 与模型，仅自己可见；Key 将加密存储
            </p>
          </div>
          <Button
            className="btn-glass btn-glass--brand gap-1.5 rounded-full px-5"
            onClick={openCreate}
          >
            <Plus className="h-4 w-4" />
            添加模型
          </Button>
        </div>

        {listError && (
          <p className="mb-4 text-sm text-red-500 dark:text-red-400">
            {listError}
          </p>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <div className="space-y-8">
            <section>
              <h2 className="mb-3 text-sm font-medium text-slate-500 dark:text-slate-400">
                功能默认模型
              </h2>
              <p className="mb-3 text-xs text-slate-400 dark:text-slate-500">
                为不同功能指定默认模型；未指定时使用平台默认模型，聊天中仍可随时手动切换
              </p>
              {preferenceError && (
                <p className="mb-3 text-sm text-red-500 dark:text-red-400">
                  {preferenceError}
                </p>
              )}
              <div className="space-y-2">
                {FEATURE_ROWS.map((feature) => renderPreferenceRow(feature))}
              </div>
            </section>

            <section>
              <h2 className="mb-3 text-sm font-medium text-slate-500 dark:text-slate-400">
                我的模型
              </h2>
              {myModels.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 py-12 text-center dark:border-white/15">
                  <Cpu className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    还没有自己的模型，点击右上角添加
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {myModels.map((model) => renderModelRow(model, false))}
                </div>
              )}
            </section>

            <section>
              <h2 className="mb-3 text-sm font-medium text-slate-500 dark:text-slate-400">
                系统模型
              </h2>
              {systemModels.length === 0 ? (
                <p className="text-sm text-slate-400 dark:text-slate-500">
                  暂无系统模型
                </p>
              ) : (
                <div className="space-y-2">
                  {systemModels.map((model) => renderModelRow(model, true))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {/* 新建/编辑模型对话框 */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{isEditing ? "编辑模型" : "添加模型"}</DialogTitle>
            <DialogDescription>
              兼容 OpenAI Chat Completions 接口的模型服务均可接入
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="model-ai-name">名称</Label>
                <Input
                  id="model-ai-name"
                  value={form.aiName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, aiName: e.target.value }))
                  }
                  placeholder="如：我的 GPT-4o"
                  maxLength={50}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="model-ai-type">类型</Label>
                <select
                  id="model-ai-type"
                  value={form.aiType}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, aiType: e.target.value }))
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:bg-card"
                >
                  {AI_TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="model-api-url">API 地址（选填，留空用类型默认）</Label>
              <Input
                id="model-api-url"
                value={form.apiUrl}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, apiUrl: e.target.value }))
                }
                placeholder="https://api.openai.com/v1"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="model-model-name">模型标识</Label>
                <Input
                  id="model-model-name"
                  value={form.modelName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, modelName: e.target.value }))
                  }
                  placeholder="如：gpt-4o-mini"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="model-max-tokens">maxTokens（选填）</Label>
                <Input
                  id="model-max-tokens"
                  value={form.maxTokens}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, maxTokens: e.target.value }))
                  }
                  placeholder="如：4096"
                  inputMode="numeric"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="model-api-key">API Key</Label>
              <Input
                id="model-api-key"
                type="password"
                value={form.apiKey}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, apiKey: e.target.value }))
                }
                placeholder={isEditing ? "留空表示不修改" : "sk-..."}
                autoComplete="off"
              />
            </div>
            {formError && (
              <p className="text-sm text-red-500 dark:text-red-400">
                {formError}
              </p>
            )}
            {testResult && (
              <p
                className={cn(
                  "text-sm",
                  testResult.ok
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-red-500 dark:text-red-400",
                )}
              >
                {testResult.message}
              </p>
            )}
          </div>
          <DialogFooter className="gap-2 sm:justify-between">
            <Button
              variant="outline"
              className="gap-1.5"
              onClick={handleTest}
              disabled={testMutation.isPending || saveMutation.isPending}
            >
              {testMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <PlugZap className="h-3.5 w-3.5" />
              )}
              测试连接
            </Button>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setFormOpen(false)}
                disabled={saveMutation.isPending}
              >
                取消
              </Button>
              <Button
                onClick={handleSave}
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending && (
                  <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                )}
                保存
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认对话框 */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>删除模型</DialogTitle>
            <DialogDescription>
              确认删除「{deleteTarget?.aiName}」？删除后聊天中将无法再选择该模型。
            </DialogDescription>
          </DialogHeader>
          {deleteError && (
            <p className="text-sm text-red-500 dark:text-red-400">
              {deleteError}
            </p>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleteMutation.isPending}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={() =>
                deleteTarget && deleteMutation.mutate(deleteTarget.id)
              }
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending && (
                <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
              )}
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
