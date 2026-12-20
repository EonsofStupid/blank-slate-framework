# src/lib/coldlight/components/

Components: a primitive with a recipe applied through the resolver. Each is built with `defineUi`, so its props are a schema and its examples render. `index.ts` exports the components and `UNITS`, which puts every one under the contract suite.

Today: Page, Frame, Text, Heading, Link, Button, Card, Grid, Region, Table, ColorWheel, TextField, Textarea, Select, Checkbox, RadioGroup, Switch, Slider, Tabs, Accordion, Icon, Image, Dialog, AlertDialog, Popover, Tooltip, Menu, Toaster, and the static catalog: Badge, Tag, Avatar, Divider, Skeleton, Progress, Meter, Breadcrumb, Pagination, Alert, Quote, Figure, List, Kbd, Code. All of them are drawn from their examples at `/dev/kinds`. A new kind starts with `bun run new kind <name>`, which writes its four files: [recipes and the resolver](../../../../.ai/specs/coldlight-recipes.md#the-four-files-of-a-kind). Back to [ColdLight](../README.md).
