"use client"

import { Popover, PopoverPanel, Transition } from "@headlessui/react"
import { ArrowRightMini, BarsThree, XMark } from "@medusajs/icons"
import { Text, clx, useToggleState } from "@medusajs/ui"
import { Fragment, useState } from "react"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { LEGAL_LINKS } from "@modules/legal/templates/legal-page"
import CountrySelect from "../country-select"
import LanguageSelect from "../language-select"
import { HttpTypes } from "@medusajs/types"
import { Locale } from "@lib/data/locales"
import type { MenuSection } from "@lib/data/menu"

// Links that sit outside the category tree. The shop sections themselves come
// from `sections`, which is derived from the live catalogue — the old
// hardcoded list here had drifted badly (it pointed at the retired
// /store/tech route and never listed CCTV or Computer & Accessories at all).
const StaticMenuItems = {
  Home: "/",
  "Get Solar Estimates": "/solar",
  Careers: "/careers",
  Account: "/account",
  Cart: "/cart",
}

type SideMenuProps = {
  regions: HttpTypes.StoreRegion[] | null
  locales: Locale[] | null
  currentLocale: string | null
  sections: MenuSection[]
}

const SideMenu = ({
  regions,
  locales,
  currentLocale,
  sections,
}: SideMenuProps) => {
  const countryToggleState = useToggleState()
  const languageToggleState = useToggleState()
  const [expanded, setExpanded] = useState<string | null>(null)

  return (
    <div className="h-full">
      <div className="flex items-center h-full">
        <Popover className="h-full flex">
          {({ open, close }) => (
            <>
              <div className="relative flex h-full">
                <Popover.Button
                  data-testid="nav-menu-button"
                  className="relative h-full flex items-center transition-all ease-out duration-200 focus:outline-none hover:text-ui-fg-base"
                >
                  <BarsThree className="w-6 h-6" />
                </Popover.Button>
              </div>

              {open && (
                <div
                  className="fixed inset-0 z-[50] bg-black/0 pointer-events-auto"
                  onClick={close}
                  data-testid="side-menu-backdrop"
                />
              )}

              <Transition
                show={open}
                as={Fragment}
                enter="transition ease-out duration-150"
                enterFrom="opacity-0"
                enterTo="opacity-100 backdrop-blur-2xl"
                leave="transition ease-in duration-150"
                leaveFrom="opacity-100 backdrop-blur-2xl"
                leaveTo="opacity-0"
              >
                <PopoverPanel className="flex flex-col absolute w-full pr-4 sm:pr-0 sm:w-1/3 2xl:w-1/4 sm:min-w-min h-[calc(100vh-1rem)] z-[51] inset-x-0 text-sm text-ui-fg-on-color m-2 backdrop-blur-2xl">
                  <div
                    data-testid="nav-menu-popup"
                    className="flex flex-col h-full bg-[rgba(3,7,18,0.5)] rounded-rounded justify-between p-6"
                  >
                    <div className="flex justify-end" id="xmark">
                      <button data-testid="close-menu-button" onClick={close}>
                        <XMark />
                      </button>
                    </div>
                    <ul className="flex flex-col gap-4 items-start justify-start overflow-y-auto flex-1 py-4 w-full">
                      <li className="w-full">
                        <LocalizedClientLink
                          href="/"
                          className="text-lg leading-8 hover:text-ui-fg-disabled"
                          onClick={close}
                          data-testid="home-link"
                        >
                          Home
                        </LocalizedClientLink>
                      </li>

                      {sections.map((section) => {
                        const isOpen = expanded === section.href
                        // A sparse section has too little filed on its child
                        // categories to be worth expanding — link straight
                        // through instead of opening an near-empty drawer.
                        const canExpand = !section.isSparse

                        return (
                          <li key={section.href} className="w-full">
                            <div className="flex items-center justify-between w-full gap-2">
                              <LocalizedClientLink
                                href={section.href}
                                className="text-lg leading-8 hover:text-ui-fg-disabled"
                                onClick={close}
                              >
                                {section.title}
                              </LocalizedClientLink>
                              {canExpand && (
                                <button
                                  type="button"
                                  aria-expanded={isOpen}
                                  aria-label={`${
                                    isOpen ? "Collapse" : "Expand"
                                  } ${section.title}`}
                                  onClick={() =>
                                    setExpanded(isOpen ? null : section.href)
                                  }
                                  className="p-2 shrink-0"
                                >
                                  <ArrowRightMini
                                    className={clx(
                                      "transition-transform duration-150",
                                      isOpen ? "rotate-90" : ""
                                    )}
                                  />
                                </button>
                              )}
                            </div>

                            {canExpand && isOpen && (
                              <ul className="flex flex-col gap-2 pl-4 pb-2 pt-1">
                                {section.groups.flatMap((group) =>
                                  group.children.map((child) => (
                                    <li key={child.id}>
                                      <LocalizedClientLink
                                        href={child.href}
                                        className="text-sm leading-7 text-ui-fg-on-color/80 hover:text-ui-fg-on-color"
                                        onClick={close}
                                      >
                                        {child.name}
                                      </LocalizedClientLink>
                                    </li>
                                  ))
                                )}
                                {section.featured.map((collection) => (
                                  <li key={collection.id}>
                                    <LocalizedClientLink
                                      href={collection.href}
                                      className="text-sm leading-7 text-ui-fg-on-color/60 hover:text-ui-fg-on-color"
                                      onClick={close}
                                    >
                                      {collection.name}
                                    </LocalizedClientLink>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        )
                      })}

                      {Object.entries(StaticMenuItems)
                        .filter(([name]) => name !== "Home")
                        .map(([name, href]) => (
                          <li key={name} className="w-full">
                            <LocalizedClientLink
                              href={href}
                              className="text-lg leading-8 hover:text-ui-fg-disabled"
                              onClick={close}
                              data-testid={`${name.toLowerCase()}-link`}
                            >
                              {name}
                            </LocalizedClientLink>
                          </li>
                        ))}
                    </ul>
                    <div className="flex flex-col gap-y-6">
                      {!!locales?.length && (
                        <div
                          className="flex justify-between"
                          onMouseEnter={languageToggleState.open}
                          onMouseLeave={languageToggleState.close}
                        >
                          <LanguageSelect
                            toggleState={languageToggleState}
                            locales={locales}
                            currentLocale={currentLocale}
                          />
                          <ArrowRightMini
                            className={clx(
                              "transition-transform duration-150",
                              languageToggleState.state ? "-rotate-90" : ""
                            )}
                          />
                        </div>
                      )}
                      <div
                        className="flex justify-between"
                        onMouseEnter={countryToggleState.open}
                        onMouseLeave={countryToggleState.close}
                      >
                        {regions && (
                          <CountrySelect
                            toggleState={countryToggleState}
                            regions={regions}
                          />
                        )}
                        <ArrowRightMini
                          className={clx(
                            "transition-transform duration-150",
                            countryToggleState.state ? "-rotate-90" : ""
                          )}
                        />
                      </div>
                      {/* The footer is hidden on mobile, so this is the
                          only way to reach the policies on a phone. */}
                      <ul className="flex flex-wrap gap-x-4 gap-y-1 txt-compact-small text-ui-fg-subtle">
                        {LEGAL_LINKS.map((l) => (
                          <li key={l.href}>
                            <LocalizedClientLink
                              href={l.href}
                              onClick={close}
                              className="hover:text-ui-fg-base"
                            >
                              {l.label}
                            </LocalizedClientLink>
                          </li>
                        ))}
                      </ul>
                      <Text className="flex justify-between txt-compact-small">
                        © {new Date().getFullYear()} CeedMart General Merchandise. All rights
                        reserved.
                      </Text>
                    </div>
                  </div>
                </PopoverPanel>
              </Transition>
            </>
          )}
        </Popover>
      </div>
    </div>
  )
}

export default SideMenu
