// FILE: desktop/main.go
// PURPOSE: Stickygator Luminka desktop wrapper.
// OWNS: Entrypoint, embedded web assets, and app-level runtime config.

package main

import (
	"embed"
	"log"

	"github.com/lirrensi/luminka/luminka"
)

//go:embed dist/*
var distAssets embed.FS

func main() {
	if err := luminka.Run(luminka.Config{
		Name:            "stickygator",
		AppVersion:      "2.0.0",
		Mode:            appMode(),
		RootPolicy:      luminka.RootPolicyPortable,
		WindowTitle:     "Stickygator",
		WindowWidth:     1400,
		WindowHeight:    900,
		WindowResizable: true,
		WindowDebug:     true, // Enable DevTools (F12) for debugging
		EnableScripts:   true,
		EnableShell:     false,
		Assets:          distAssets,
	}); err != nil {
		log.Fatal(err)
	}
}
