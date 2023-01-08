using Microsoft.Toolkit.Uwp.Notifications;

namespace AppInstaller
{
    public class Message
    {
        private ToastContentBuilder? toast;

        public Message(string message, string programname)
        {
            if (message == null)
            {
                this.toast = new ToastContentBuilder()
                    .AddText("App Installer")
                    .AddText("An error occured while installing " + programname)
                    .AddText("Please try again later");
            }
            else if (message == "installing")
            {
                this.toast = new ToastContentBuilder()
                    .AddText("App Installer")
                    .AddText("Installing " + programname)
                    .AddText("Please wait");
            }
            else if (message == "installed")
            {
                this.toast = new ToastContentBuilder()
                    .AddText("App Installer")
                    .AddText(programname + " has been installed")
                    .AddText("Please wait");
            }
            else if (message == "failed")
            {
                this.toast = new ToastContentBuilder()
                    .AddText("App Installer")
                    .AddText("An error occured while installing " + programname)
                    .AddText("Please try again later");
            }
            else if (message == "uninstalling")
            {
                this.toast = new ToastContentBuilder()
                    .AddText("App Installer")
                    .AddText("Uninstalling " + programname)
                    .AddText("Please wait");
            }
            else if (message == "uninstalled")
            {
                this.toast = new ToastContentBuilder()
                    .AddText("App Installer")
                    .AddText(programname + " has been uninstalled")
                    .AddText("Please wait");
            }
            else if (message == "uninstallfailed")
            {
                this.toast = new ToastContentBuilder()
                    .AddText("App Installer")
                    .AddText("An error occured while uninstalling " + programname)
                    .AddText("Please try again later");
            }
            else if (message == "updating")
            {
                this.toast = new ToastContentBuilder()
                    .AddText("App Installer")
                    .AddText("Updating " + programname)
                    .AddText("Please wait");
            }
            else if (message == "updated")
            {
                this.toast = new ToastContentBuilder()
                    .AddText("App Installer")
                    .AddText(programname + " has been updated")
                    .AddText("Please wait");
            }
            else if (message == "updatefailed")
            {
                this.toast = new ToastContentBuilder()
                    .AddText("App Installer")
                    .AddText("An error occured while updating " + programname)
                    .AddText("Please try again later");
            }
            else if (message == "error")
            {
                this.toast = new ToastContentBuilder()
                    .AddText("App Installer")
                    .AddText("An error occured while installing " + programname)
                    .AddText("Please try again later");
            }
            else
            {
                this.toast = new ToastContentBuilder()
                    .AddText("App Installer")
                    .AddText("")
                    .AddText("");
            }
        }

        public void Send()
        {
            if (toast != null)
            {
                toast.SetToastScenario(ToastScenario.Default).Show();
            }
        }
    }
}
