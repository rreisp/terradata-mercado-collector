declare module "../../app-instance/widgets" {
  import type React from "react";
  import type { Field } from "@/core/types/field";
  import type { FieldRendererProps } from "@/core/types/field-renderer-props";

  export type InstanceFieldType = never;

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

  export const INSTANCE_FIELD_TYPES: readonly InstanceFieldType[];
  export const INSTANCE_WIDGET_RENDERERS: Partial<
    Record<InstanceFieldType, InstanceWidgetRenderer>
  >;
}