//go:build !browser

package main

import "github.com/lirrensi/luminka/luminka"

func appMode() luminka.Mode { return luminka.ModeWebview }
