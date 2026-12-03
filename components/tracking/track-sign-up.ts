"use client";

import { useEffect } from "react";

import { markSignUpSent, trackEvent } from "@/lib/tracking/browser";

/**
 * Avisa Meta e Google de que uma conta foi criada, sem nenhum dado da pessoa.
 * `created` é o aviso de "confirme o seu e-mail" (`state.pendingEmail`): ele só
 * aparece para conta recém-criada, nunca para e-mail que já tinha cadastro.
 * (Com a confirmação de e-mail desligada no Supabase não haveria esse aviso.)
 * Uma vez por sessão: "Corrigir o e-mail" e reenviar não contam de novo.
 */
export function useTrackSignUp(created: boolean) {
  useEffect(() => {
    if (created && markSignUpSent()) trackEvent("CompleteRegistration");
  }, [created]);
}
