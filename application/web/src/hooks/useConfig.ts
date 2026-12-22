import { useState, useEffect, useCallback } from "react";
import { api } from "../services/api";
import type { AppConfig, ChatMode } from "../types";

interface ConfigState {
  model: string;
  mode: ChatMode;
  skills: string[];
  mcp_servers: string[];
  strands_tools: string[];
  debugMode: boolean;
}

export function useConfig() {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [configState, setConfigState] = useState<ConfigState>({
    model: "Claude 5.6 Opus",
    mode: "Agent",
    skills: [],
    mcp_servers: [],
    strands_tools: [],
    debugMode: true,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const cfg = await api.getConfig();
        setConfig(cfg);
        setConfigState({
          model: cfg.currentModel,
          mode: cfg.defaultMode,
          skills: [],
          mcp_servers: [],
          strands_tools: [],
          debugMode: false,
        });
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to load config";
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    loadConfig();
  }, []);

  const updateModel = useCallback(async (model: string) => {
    try {
      await api.saveModel(model);
      setConfigState((prev) => ({ ...prev, model }));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to save model";
      setError(errorMessage);
    }
  }, []);

  const updateMode = useCallback((mode: ChatMode) => {
    setConfigState((prev) => ({ ...prev, mode }));
  }, []);

  const updateSkills = useCallback(async (skills: string[]) => {
    try {
      await api.saveTools(
        skills,
        configState.mcp_servers,
        configState.strands_tools
      );
      setConfigState((prev) => ({ ...prev, skills }));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to save skills";
      setError(errorMessage);
    }
  }, [configState.mcp_servers, configState.strands_tools]);

  const updateMcpServers = useCallback(async (mcp_servers: string[]) => {
    try {
      await api.saveTools(
        configState.skills,
        mcp_servers,
        configState.strands_tools
      );
      setConfigState((prev) => ({ ...prev, mcp_servers }));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to save MCP servers";
      setError(errorMessage);
    }
  }, [configState.skills, configState.strands_tools]);

  const updateStrandsTools = useCallback(async (strands_tools: string[]) => {
    try {
      await api.saveTools(
        configState.skills,
        configState.mcp_servers,
        strands_tools
      );
      setConfigState((prev) => ({ ...prev, strands_tools }));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to save Strands tools";
      setError(errorMessage);
    }
  }, [configState.skills, configState.mcp_servers]);

  const updateDebugMode = useCallback((debugMode: boolean) => {
    setConfigState((prev) => ({ ...prev, debugMode }));
  }, []);

  return {
    config,
    configState,
    isLoading,
    error,
    updateModel,
    updateMode,
    updateSkills,
    updateMcpServers,
    updateStrandsTools,
    updateDebugMode,
  };
}
