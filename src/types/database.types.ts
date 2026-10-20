export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      credenciales: {
        Row: {
          actualizado_en: string
          password: string
          perfil_id: string
        }
        Insert: {
          actualizado_en?: string
          password: string
          perfil_id: string
        }
        Update: {
          actualizado_en?: string
          password?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credenciales_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: true
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      orden_eventos: {
        Row: {
          creado_en: string | null
          creado_por: string | null
          estado: Database["public"]["Enums"]["estado_orden"]
          id: string
          nota: string | null
          orden_id: string
        }
        Insert: {
          creado_en?: string | null
          creado_por?: string | null
          estado: Database["public"]["Enums"]["estado_orden"]
          id?: string
          nota?: string | null
          orden_id: string
        }
        Update: {
          creado_en?: string | null
          creado_por?: string | null
          estado?: Database["public"]["Enums"]["estado_orden"]
          id?: string
          nota?: string | null
          orden_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orden_eventos_orden_id_fkey"
            columns: ["orden_id"]
            isOneToOne: false
            referencedRelation: "ordenes"
            referencedColumns: ["id"]
          },
        ]
      }
      ordenes: {
        Row: {
          actualizado_en: string
          averia: string | null
          creado_en: string
          descripcion: string
          estado: Database["public"]["Enums"]["estado_orden"]
          fecha_entrada: string | null
          fecha_salida: string | null
          id: string
          monto_final: number | null
          num_serie: string | null
          numero: number
          ref_cliente: string | null
          reparacion: string | null
          taller_id: string
        }
        Insert: {
          actualizado_en?: string
          averia?: string | null
          creado_en?: string
          descripcion: string
          estado?: Database["public"]["Enums"]["estado_orden"]
          fecha_entrada?: string | null
          fecha_salida?: string | null
          id?: string
          monto_final?: number | null
          num_serie?: string | null
          numero?: never
          ref_cliente?: string | null
          reparacion?: string | null
          taller_id: string
        }
        Update: {
          actualizado_en?: string
          averia?: string | null
          creado_en?: string
          descripcion?: string
          estado?: Database["public"]["Enums"]["estado_orden"]
          fecha_entrada?: string | null
          fecha_salida?: string | null
          id?: string
          monto_final?: number | null
          num_serie?: string | null
          numero?: never
          ref_cliente?: string | null
          reparacion?: string | null
          taller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ordenes_taller_id_fkey"
            columns: ["taller_id"]
            isOneToOne: false
            referencedRelation: "talleres"
            referencedColumns: ["id"]
          },
        ]
      }
      ordenes_fotos: {
        Row: {
          creado_en: string
          creado_por: string | null
          id: string
          orden_id: string
          ruta: string
        }
        Insert: {
          creado_en?: string
          creado_por?: string | null
          id?: string
          orden_id: string
          ruta: string
        }
        Update: {
          creado_en?: string
          creado_por?: string | null
          id?: string
          orden_id?: string
          ruta?: string
        }
        Relationships: [
          {
            foreignKeyName: "ordenes_fotos_orden_id_fkey"
            columns: ["orden_id"]
            isOneToOne: false
            referencedRelation: "ordenes"
            referencedColumns: ["id"]
          },
        ]
      }
      ordenes_notas: {
        Row: {
          actualizado_en: string
          nota: string | null
          orden_id: string
        }
        Insert: {
          actualizado_en?: string
          nota?: string | null
          orden_id: string
        }
        Update: {
          actualizado_en?: string
          nota?: string | null
          orden_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ordenes_notas_orden_id_fkey"
            columns: ["orden_id"]
            isOneToOne: true
            referencedRelation: "ordenes"
            referencedColumns: ["id"]
          },
        ]
      }
      perfiles: {
        Row: {
          creado_en: string
          id: string
          nombre: string | null
          rol: Database["public"]["Enums"]["rol_usuario"]
          taller_id: string | null
        }
        Insert: {
          creado_en?: string
          id: string
          nombre?: string | null
          rol?: Database["public"]["Enums"]["rol_usuario"]
          taller_id?: string | null
        }
        Update: {
          creado_en?: string
          id?: string
          nombre?: string | null
          rol?: Database["public"]["Enums"]["rol_usuario"]
          taller_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "perfiles_taller_id_fkey"
            columns: ["taller_id"]
            isOneToOne: false
            referencedRelation: "talleres"
            referencedColumns: ["id"]
          },
        ]
      }
      precintos: {
        Row: {
          codigo: string
          creado_en: string
          id: string
          orden_id: string
        }
        Insert: {
          codigo: string
          creado_en?: string
          id?: string
          orden_id: string
        }
        Update: {
          codigo?: string
          creado_en?: string
          id?: string
          orden_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "precintos_orden_id_fkey"
            columns: ["orden_id"]
            isOneToOne: false
            referencedRelation: "ordenes"
            referencedColumns: ["id"]
          },
        ]
      }
      presupuesto_lineas: {
        Row: {
          concepto: string
          grupo: string | null
          id: string
          importe: number
          obligatoria: boolean
          orden_visual: number
          presupuesto_id: string
          seleccionada: boolean
        }
        Insert: {
          concepto: string
          grupo?: string | null
          id?: string
          importe?: number
          obligatoria?: boolean
          orden_visual?: number
          presupuesto_id: string
          seleccionada?: boolean
        }
        Update: {
          concepto?: string
          grupo?: string | null
          id?: string
          importe?: number
          obligatoria?: boolean
          orden_visual?: number
          presupuesto_id?: string
          seleccionada?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "presupuesto_lineas_presupuesto_id_fkey"
            columns: ["presupuesto_id"]
            isOneToOne: false
            referencedRelation: "presupuestos"
            referencedColumns: ["id"]
          },
        ]
      }
      presupuestos: {
        Row: {
          creado_en: string
          enviado_en: string | null
          estado: Database["public"]["Enums"]["estado_presupuesto"]
          id: string
          orden_id: string
          respondido_en: string | null
          respondido_por: string | null
          total_aceptado: number | null
          version: number
        }
        Insert: {
          creado_en?: string
          enviado_en?: string | null
          estado?: Database["public"]["Enums"]["estado_presupuesto"]
          id?: string
          orden_id: string
          respondido_en?: string | null
          respondido_por?: string | null
          total_aceptado?: number | null
          version?: number
        }
        Update: {
          creado_en?: string
          enviado_en?: string | null
          estado?: Database["public"]["Enums"]["estado_presupuesto"]
          id?: string
          orden_id?: string
          respondido_en?: string | null
          respondido_por?: string | null
          total_aceptado?: number | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "presupuestos_orden_id_fkey"
            columns: ["orden_id"]
            isOneToOne: false
            referencedRelation: "ordenes"
            referencedColumns: ["id"]
          },
        ]
      }
      talleres: {
        Row: {
          activo: boolean
          creado_en: string
          direccion: string | null
          email: string | null
          id: string
          nombre: string
          telefono: string | null
        }
        Insert: {
          activo?: boolean
          creado_en?: string
          direccion?: string | null
          email?: string | null
          id?: string
          nombre: string
          telefono?: string | null
        }
        Update: {
          activo?: boolean
          creado_en?: string
          direccion?: string | null
          email?: string | null
          id?: string
          nombre?: string
          telefono?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      decidir_destino: {
        Args: { p_orden_id: string; p_recoge: boolean }
        Returns: undefined
      }
      enviar_presupuesto: {
        Args: { p_presupuesto_id: string }
        Returns: undefined
      }
      es_admin: { Args: never; Returns: boolean }
      guardar_lineas_presupuesto: {
        Args: { p_lineas: Json; p_presupuesto_id: string }
        Returns: undefined
      }
      mi_taller: { Args: never; Returns: string }
      reabrir_orden: {
        Args: { p_motivo: string; p_orden_id: string }
        Returns: undefined
      }
      responder_presupuesto: {
        Args: {
          p_aceptado: boolean
          p_lineas: string[]
          p_presupuesto_id: string
        }
        Returns: undefined
      }
      resumen_mensual: {
        Args: { p_meses?: number }
        Returns: {
          cobrado: number
          entradas: number
          entregadas: number
          mes: string
        }[]
      }
      retirar_presupuesto: {
        Args: { p_presupuesto_id: string }
        Returns: undefined
      }
    }
    Enums: {
      estado_orden:
        | "entrada"
        | "presupuestado"
        | "aceptado"
        | "rechazado"
        | "en_reparacion"
        | "terminado"
        | "entregado"
        | "sin_reparacion"
        | "devolucion"
        | "punto_limpio"
      estado_presupuesto: "borrador" | "pendiente" | "aceptado" | "rechazado"
      rol_usuario: "admin" | "cliente"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      estado_orden: [
        "entrada",
        "presupuestado",
        "aceptado",
        "rechazado",
        "en_reparacion",
        "terminado",
        "entregado",
        "sin_reparacion",
        "devolucion",
        "punto_limpio",
      ],
      estado_presupuesto: ["borrador", "pendiente", "aceptado", "rechazado"],
      rol_usuario: ["admin", "cliente"],
    },
  },
} as const
