import React from "react";
import type { Field } from "@/core/types/field";
import type { FieldRendererProps } from "@/core/types/field-renderer-props";
import type { InstanceFieldType } from "./types";

export interface InstanceWidgetRenderProps {
    field: Field;
    editMode: boolean;
    language: string;
    error?: string;
    formik: FieldRendererProps["formik"];
}

export type InstanceWidgetRenderer = (
    props: InstanceWidgetRenderProps
) => React.ReactNode;

export const INSTANCE_WIDGET_RENDERERS: Partial<
    Record<InstanceFieldType, InstanceWidgetRenderer>
> = {
};

// Mantém a lista sincronizada com os renderizadores registrados (ou explicitamente tipada)
export const INSTANCE_FIELD_TYPES: readonly InstanceFieldType[] = Object.keys(
    INSTANCE_WIDGET_RENDERERS
) as InstanceFieldType[];

export type { InstanceFieldType };
