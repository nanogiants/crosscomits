import ArticleIcon from '@mui/icons-material/Article';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import ExtensionIcon from '@mui/icons-material/Extension';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { FunctionComponent } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const HelpMediatorModal: FunctionComponent<Props> = ({ open, onClose }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      maxWidth="md"
      fullWidth>
      <DialogTitle> So kannst du Beiträge erstellen</DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 3 }}>
          <Typography variant="body1" paragraph>
            Als Mediator hast du drei verschiedene Wege, Beiträge auf der Plattform zu erstellen. Nach dem Erstellen kannst du deine
            Beiträge zu Sammlungen hinzufügen, die du dann für deine Lernenden freigeben kannst. Jede Option bietet unterschiedliche
            Möglichkeiten, Lernmaterialien zu erstellen und zu präsentieren:
          </Typography>
          <Typography variant="body1" paragraph>
            Um einen neuen Beitrag zu erstellen, klicke auf den Button "Neuer Beitrag", der auf dem Dashboard und unter dem Reiter
            "Beiträge" verfügbar ist. Es öffnet sich ein Dropdown-Menü, aus dem du zwischen "Artikel", "H5P" und "Hypermedia Novel" wählen
            kannst.
          </Typography>
        </Box>

        <List>
          <ListItem alignItems="flex-start">
            <ListItemIcon>
              <ArticleIcon color="primary" />
            </ListItemIcon>
            <ListItemText
              primary="1. Artikel"
              secondary={
                <>
                  <Typography component="span" variant="body2" color="text.primary" paragraph>
                    Erstelle Beiträge mit Texten. Diese Option eignet sich für:
                  </Typography>
                  <Typography component="div" variant="body2">
                    • Lehrmaterialien mit überwiegend textlichem Inhalt
                    <br />• Erklärungen zu bestimmten Themen
                    <br />• Anleitungen und Dokumentationen
                    <br />• Strukturierte Informationen, die keinen interaktiven Elementen benötigen
                  </Typography>
                </>
              }
            />
          </ListItem>

          <ListItem alignItems="flex-start">
            <ListItemIcon>
              <AutoStoriesIcon color="primary" />
            </ListItemIcon>
            <ListItemText
              primary="2. Hypermedia Novel"
              secondary={
                <>
                  <Typography component="span" variant="body2" color="text.primary" paragraph>
                    Erstelle interaktive, multimediale Beiträge als Lerngeschichten. Diese Option bietet:
                  </Typography>
                  <Typography component="div" variant="body2">
                    • Kombination aus Text, Bildern, Audio und Video
                    <br />• Verzweigte Erzählpfade mit verschiedenen Lernwegen
                    <br />• Eingebettete Medienelemente für ein reichhaltiges Lernerlebnis
                    <br />• Möglichkeit zur Erstellung von interaktiven Szenarien
                  </Typography>
                </>
              }
            />
          </ListItem>

          <ListItem alignItems="flex-start">
            <ListItemIcon>
              <ExtensionIcon color="primary" />
            </ListItemIcon>
            <ListItemText
              primary="3. Interaktive Aufgaben - H5P"
              secondary={
                <>
                  <Typography component="span" variant="body2" color="text.primary" paragraph>
                    Erstelle Beiträge mit H5P für hochgradig interaktive Lernelemente. Bei dieser Option:
                  </Typography>
                  <Typography component="div" variant="body2">
                    • Musst du zuerst H5P-Inhalte über den Reiter "H5P-Inhalte" erstellen
                    <br />• Kannst du danach beim Erstellen eines Beitrags die vorab erstellten H5P-Inhalte auswählen
                    <br />• Stehen dir interaktive Quizze, Umfragen und Drag-and-Drop-Aufgaben zur Verfügung
                    <br />• Kannst du interaktive Videos, Lückentexte und Memory-Spiele einsetzen
                    <br />• Ist sofortiges Feedback für Lernende möglich
                    <br />• Können Lernfortschritte verfolgt werden
                  </Typography>
                </>
              }
            />
          </ListItem>
        </List>

        <Box sx={{ mt: 3 }}>
          <Typography variant="body1" paragraph>
            Wähle die Option, die am besten zu deinen Lernzielen und dem gewünschten Grad an Interaktivität passt. Nach dem Erstellen kannst
            du die Beiträge zu deinen Sammlungen hinzufügen, die du dann für deine Lernenden freigeben kannst. Die Lernenden greifen über
            die veröffentlichten Sammlungen auf deine Beiträge zu.
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained" color="primary">
          Verstanden
        </Button>
      </DialogActions>
    </Dialog>
  );
};
