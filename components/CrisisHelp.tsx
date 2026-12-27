"use client";

import { useRef } from "react";
import { Icon } from "@/components/icons";

/** Ways to reach a person right now. 988 answers in the US and Canada. */
export function CrisisActions() {
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <a href="tel:988" className="btn bg-on-peach text-peach hover:opacity-90">
          <Icon name="phone" />
          Call 988
        </a>
        <a href="sms:988" className="btn bg-on-peach text-peach hover:opacity-90">
          <Icon name="message" />
          Text 988
        </a>
        <a
          href="https://findahelpline.com"
          target="_blank"
          rel="noreferrer"
          className="btn btn-line"
        >
          <Icon name="globe" />
          Find a line in your country
        </a>
      </div>
      <p className="mt-2.5 text-sm text-on-peach-2">988 answers at any hour in the US and Canada.</p>
    </div>
  );
}

/** Always one tap away in the chat, whether or not a message triggered it. */
export function CrisisHelpButton({
  className = "bg-peach text-on-peach hover:bg-peach-strong",
}: {
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className={`btn px-4 ${className}`}
      >
        <Icon name="phone" size={18} />
        Urgent help
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="urgent-help-title"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto w-[min(34rem,calc(100vw-2rem))] rounded-3xl bg-peach text-on-peach"
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 id="urgent-help-title" className="display text-3xl">
              You don&apos;t have to wait for an app
            </h2>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close"
              className="btn -mr-3 -mt-2 w-11 shrink-0 p-0 hover:bg-peach-strong"
            >
              <Icon name="close" />
            </button>
          </div>
          <p className="mb-5 mt-3 leading-relaxed">
            If you or someone near you is in danger, call your local emergency number now. If you
            need to talk to someone trained for this, these lines are free to contact.
          </p>
          <CrisisActions />
        </div>
      </dialog>
    </>
  );
}
